import {
  MAX_OWNER_NAME_LENGTH,
  MAX_CONTACT_NAME_LENGTH,
} from '../constants/appConfig';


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