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
    id UUID PRIMARY KEY,

    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    name TEXT NOT NULL,

    phone TEXT NOT NULL,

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