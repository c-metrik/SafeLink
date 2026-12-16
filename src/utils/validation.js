import { MAX_OWNER_NAME_LENGTH, MAX_CONTACT_NAME_LENGTH, MAX_CONTACTS, } from '../constants/appConfig';


export function validateOwnerName(name) {
    const value = name.trim();

    if (!value) {
        return 'Name is required.';
    }

    if (value.length < 2 || value.length > MAX_OWNER_NAME_LENGTH) {
        return `Name must contain 2 to ${MAX_OWNER_NAME_LENGTH} characters.`;
    }

    if (!/^[A-Za-z '-]+$/.test(value) || !/[A-Za-z]/.test(value)) {
        return 'Use Latin letters, spaces, hyphens or apostrophes.';
    }

    return null;
}

export function validateContactName(name) {
    const value = name.trim();

    if (!value) {
        return 'Contact name is required.';
    }

    if (value.length < 2 || value.length > MAX_CONTACT_NAME_LENGTH) {
        return `Contact name must contain 2 to ${MAX_CONTACT_NAME_LENGTH} characters.`;
    }

    return null;
}

export function normalizePhoneNumber(phone) {
    return phone
        .trim()
        .replace(/[\s()-]/g, '')
        .replace(/^00/, '+');
}

export function validatePhoneNumber(phone) {
    const value = normalizePhoneNumber(phone);

    if (!value) {
        return 'Phone number is required.';
    }

    if (!/^\+[1-9]\d{6,14}$/.test(value)) {
        return 'Enter a valid international phone number.';
    }

    return null;
}

export function validateEmail(email) {
    const value = email.trim();

    if (!value) {
        return 'Email is required.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return 'Enter a valid email address.';
    }

    return null;
}

export function validatePassword(password) {
    if (!password) {
        return 'Password is required.';
    }

    const failedRequirement = getPasswordRequirements(password)
        .find(requirement => !requirement.valid);

    return failedRequirement?.error ?? null;
}

export function validatePasswordConfirmation(confirmation, password) {
    if (!confirmation) {
        return 'Please confirm your password.';
    }

    if (confirmation !== password) {
        return 'Passwords do not match.';
    }

    return null;
}

export function validateLoginPassword(password) {
    if (!password) {
        return 'Password is required.';
    }

    return null;
}

export function getPasswordRequirements(password = '') {
    return [
        {
            label: 'At least 8 characters',
            error: 'Password must contain at least 8 characters.',
            valid: password.length >= 8,
        },
        {
            label: 'An uppercase letter',
            error: 'Password must contain an uppercase letter.',
            valid: /[A-Z]/.test(password),
        },
        {
            label: 'A lowercase letter',
            error: 'Password must contain a lowercase letter.',
            valid: /[a-z]/.test(password),
        },
        {
            label: 'A number',
            error: 'Password must contain a number.',
            valid: /[0-9]/.test(password),
        },
    ];
}

export function validateSnapshot(snapshot) {
    if (!snapshot || !snapshot.profile) {
        return 'No owner profile found.';
    }

    if (typeof snapshot.profile.name !== 'string') {
        return 'Invalid owner profile.';
    }

    const profileError = validateOwnerName(
        snapshot.profile.name
    );

    if (profileError) {
        return profileError;
    }

    if (!Array.isArray(snapshot.contacts)) {
        return 'Invalid contacts data.';
    }

    if (snapshot.contacts.length > MAX_CONTACTS) {
        return `Maximum of ${MAX_CONTACTS} contacts allowed.`;
    }

    const ids = new Set();
    const phones = new Set();

    for (const contact of snapshot.contacts) {
        if (
            !contact ||
            typeof contact.id !== 'string' ||
            !contact.id.trim() ||
            typeof contact.name !== 'string' ||
            typeof contact.phone !== 'string'
        ) {
            return 'Invalid contact data.';
        }

        const nameError = validateContactName(contact.name);
        const phoneError = validatePhoneNumber(contact.phone);

        if (nameError) {
            return nameError;
        }

        if (phoneError) {
            return phoneError;
        }

        const normalizedPhone = normalizePhoneNumber(
            contact.phone
        );

        if (phones.has(normalizedPhone)) {
            return 'Duplicate phone number.';
        }

        if (ids.has(contact.id)) {
            return 'Duplicate contact ID.';
        }

        if (
            contact.phone !== normalizedPhone ||
            contact.name !== contact.name.trim()
        ) {
            return 'Invalid contact format.';
        }

        ids.add(contact.id);
        phones.add(normalizedPhone);
    }

    return null;
}
