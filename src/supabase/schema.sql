-- SafeLink database schema

-- ==========================================
-- PROFILES
-- ==========================================

CREATE TABLE public.profiles (
    user_id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    name TEXT NOT NULL,

    CONSTRAINT valid_owner_name CHECK (
        char_length(name) BETWEEN 2 AND 30
        AND name = btrim(name)
        AND name ~ '^[A-Za-z ''-]+$'
        AND name ~ '[A-Za-z]'
    )
);

-- ==========================================
-- CONTACTS
-- ==========================================

CREATE TABLE public.contacts (
    id UUID NOT NULL,

    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    name TEXT NOT NULL,

    phone TEXT NOT NULL,

    CONSTRAINT contacts_pkey PRIMARY KEY (
        user_id, id
    ),

    CONSTRAINT valid_contact_name CHECK (
        char_length(name) BETWEEN 2 AND 50
        AND name = btrim(name)
    ),

    CONSTRAINT valid_phone_number CHECK (
        phone ~ '^[+][1-9][0-9]{6,14}$'
    ),

    CONSTRAINT unique_contact_phone UNIQUE (
        user_id, phone
    )
);

-- ==========================================
-- ROW LEVEL SECURITY
-- ==========================================

ALTER TABLE public.profiles
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.contacts
ENABLE ROW LEVEL SECURITY;

-- Profile policies

CREATE POLICY "Users can read their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can create their own profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete their own profile"
ON public.profiles
FOR DELETE
TO authenticated
USING ((SELECT auth.uid()) = user_id);

-- Contact policies

CREATE POLICY "Users can read their own contacts"
ON public.contacts
FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can create their own contacts"
ON public.contacts
FOR INSERT
TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own contacts"
ON public.contacts
FOR UPDATE
TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete their own contacts"
ON public.contacts
FOR DELETE
TO authenticated
USING ((SELECT auth.uid()) = user_id);

-- ==========================================
-- MAXIMUM FIVE TRUSTED CONTACTS
-- ==========================================

CREATE OR REPLACE FUNCTION public.enforce_contact_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    PERFORM pg_advisory_xact_lock(
        hashtextextended(NEW.user_id::text, 0)
    );

    IF (
        SELECT COUNT(*)
        FROM public.contacts
        WHERE user_id = NEW.user_id
          AND id <> NEW.id
    ) >= 5 THEN
        RAISE EXCEPTION
            'Maximum of five trusted contacts allowed';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER contacts_enforce_limit
BEFORE INSERT OR UPDATE OF user_id ON public.contacts
FOR EACH ROW
EXECUTE FUNCTION public.enforce_contact_limit();


-- ==========================================
-- TABLE ACCESS PERMISSIONS
-- ==========================================

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.profiles, public.contacts
TO authenticated;

REVOKE ALL
ON public.profiles, public.contacts
FROM anon;


-- ==========================================
-- ATOMIC CLOUD BACKUP FUNCTION
-- ==========================================

CREATE OR REPLACE FUNCTION public.backup_safelink(
    p_name TEXT,
    p_contacts JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID := auth.uid();
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF p_contacts IS NULL
        OR jsonb_typeof(p_contacts) <> 'array' THEN
        RAISE EXCEPTION 'Invalid contacts data';
    END IF;

    IF jsonb_array_length(p_contacts) > 5 THEN
        RAISE EXCEPTION 'Maximum of five contacts allowed';
    END IF;

    PERFORM pg_advisory_xact_lock(
        hashtextextended(v_user_id::text, 0)
    );

    INSERT INTO public.profiles (user_id, name)
    VALUES (v_user_id, p_name)
    ON CONFLICT (user_id)
    DO UPDATE SET name = EXCLUDED.name;

    DELETE FROM public.contacts
    WHERE user_id = v_user_id;

    INSERT INTO public.contacts (
        id,
        user_id,
        name,
        phone
    )
    SELECT
        contact.id,
        v_user_id,
        contact.name,
        contact.phone
    FROM jsonb_to_recordset(p_contacts) AS contact(
        id UUID,
        name TEXT,
        phone TEXT
    );
END;
$$;

REVOKE EXECUTE ON FUNCTION
    public.backup_safelink(TEXT, JSONB)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION
    public.backup_safelink(TEXT, JSONB)
TO authenticated;


-- ==========================================
-- ATOMIC CLOUD BACKUP RETRIEVAL FUNCTION
-- ==========================================

CREATE OR REPLACE FUNCTION public.restore_safelink()
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
    SELECT jsonb_build_object(
        'profile', jsonb_build_object(
            'name', p.name
        ),
        'contacts', COALESCE(
            (
                SELECT jsonb_agg(
                    jsonb_build_object(
                        'id', c.id,
                        'name', c.name,
                        'phone', c.phone
                    )
                    ORDER BY c.name
                )
                FROM public.contacts c
                WHERE c.user_id = p.user_id
            ),
            '[]'::jsonb
        )
    )
    FROM public.profiles p
    WHERE p.user_id = auth.uid();
$$;

REVOKE EXECUTE ON FUNCTION
    public.restore_safelink()
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION
    public.restore_safelink()
TO authenticated;
