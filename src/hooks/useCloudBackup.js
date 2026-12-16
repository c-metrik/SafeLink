import { useState, useCallback, useEffect } from 'react';
import { fetchRemoteSnapshot } from '../services/supabaseService';
import { requireInternetConnection } from '../services/networkService';
import { getCloudErrorMessage } from '../utils/errorMessages';


export function useCloudBackup() {
    const [snapshot, setSnapshot] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const loadBackup = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError(null);

        try {
            await requireInternetConnection();

            const data = await fetchRemoteSnapshot();

            setSnapshot(data);
        } catch (error) {
            setError(
                getCloudErrorMessage(
                    error,
                    'Unable to retrieve cloud backup. Please try again.'
                )
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadBackup();
    }, [loadBackup]);

    const refresh = useCallback(() => {
        return loadBackup(true);
    }, [loadBackup]);

    return {
        snapshot,
        loading,
        refreshing,
        error,
        refresh,
    };
}
