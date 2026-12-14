import { requireSupabase } from './supabaseClient';
import { requireInternetConnection } from './networkService';

export async function register(email, password) {
    await requireInternetConnection();

    const client = requireSupabase();

    const { data, error } = await client.auth.signUp({
        email: email.trim(),
        password,
    });

    if (error) {
        throw error;
    }

    return data;
}

export async function login(email, password) {
    await requireInternetConnection();
    
    const client = requireSupabase();

    const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
    });

    if (error) {
        throw error;
    }

    return data;
}

export async function logout() {
    const client = requireSupabase();

    const { error } = await client.auth.signOut({
        scope: 'local',
    });

    if (error) {
        const {
            data: { session },
            error: sessionError,
        } = await client.auth.getSession();

        if (sessionError || session !== null) {
            throw error;
        }
    }
}