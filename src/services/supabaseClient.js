import 'react-native-url-polyfill/auto';

import { createClient } from '@supabase/supabase-js';
import { secureStorage } from './secureStorage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

function initializeSupabase() {
    if (!supabaseUrl || !supabaseKey) {
        return null;
    }

    try {
        return createClient(supabaseUrl, supabaseKey, {
            auth: {
                storage: secureStorage,
                autoRefreshToken: true,
                persistSession: true,
                detectSessionInUrl: false,
            },
        });
    } catch (error) {
        console.warn('Unable to initialize Supabase.');
        return null;
    }
}

export const supabase = initializeSupabase();

export const isCloudConfigured = supabase !== null;

export function requireSupabase() {
    if (!supabase) {
        throw new Error('Cloud backup is unavailable.');
    }

    return supabase;
}