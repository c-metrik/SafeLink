import { getLocalSnapshot, replaceLocalSnapshot, } from './databaseService';

import { uploadRemoteSnapshot, fetchRemoteSnapshot, } from './supabaseService';

import { requireInternetConnection, } from './networkService';

import { validateSnapshot } from '../utils/validation';

export async function backupToCloud() {
    await requireInternetConnection();

    const snapshot = await getLocalSnapshot();

    const validationError = validateSnapshot(snapshot);

    if (validationError) {
        throw new Error(validationError);
    }

    await uploadRemoteSnapshot(snapshot);
}

export async function restoreFromCloud() {
    await requireInternetConnection();
    
    const snapshot = await fetchRemoteSnapshot();

    if (snapshot === null) {
        throw new Error('No cloud backup found.');
    }

    const validationError = validateSnapshot(snapshot);

    if (validationError) {
        throw new Error(validationError);
    }

    await replaceLocalSnapshot(snapshot);

    return snapshot;
}