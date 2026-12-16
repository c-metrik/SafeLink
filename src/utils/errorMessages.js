export function getCloudErrorMessage(error, fallback) {
    const message = error?.message || '';
    const normalized = message.toLowerCase();

    if (
        normalized.includes('network request failed') ||
        normalized.includes('failed to fetch') ||
        normalized.includes('no internet connection')
    ) {
        return 'No internet connection. Please try again.';
    }

    if (message === 'No cloud backup found.') {
        return message;
    }

    if (message === 'No owner profile found.') {
        return 'Save your owner name before backing up.';
    }

    if (error?.code === 'invalid_credentials') {
        return 'Incorrect email or password.';
    }

    if (error?.code === 'user_already_exists') {
        return 'An account with this email already exists.';
    }

    if (error?.code === 'email_not_confirmed') {
        return 'Please confirm your email address first.';
    }

    return fallback;
}
