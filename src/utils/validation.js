export function validateOwnerName(name) {
  const value = name.trim();

  if (!value) {
    return 'Name is required.';
  }

  if (value.length < 2 || value.length > 30) {
    return 'Name must contain 2 to 30 characters.';
  }

  if (!/^[A-Za-z '-]+$/.test(value) || !/[A-Za-z]/.test(value)) {
    return 'Use Latin letters, spaces, hyphens or apostrophes.';
  }

  return null;
}