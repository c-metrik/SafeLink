import {
    createContext,
    useContext,
    useEffect,
    useState,
} from 'react';

import { AppState } from 'react-native';

import {
    supabase,
    isCloudConfigured,
} from '../services/supabaseClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(isCloudConfigured);

    useEffect(() => {
        if (!supabase) {
            return;
        }

        const { data: { subscription } } =
            supabase.auth.onAuthStateChange((event, session) => {
                setSession(session);
                setLoading(false);
            });

        function handleAppState(state) {
            if (state === 'active') {
                supabase.auth.startAutoRefresh();
            } else {
                supabase.auth.stopAutoRefresh();
            }
        }

        handleAppState(AppState.currentState);

        const appStateSubscription = AppState.addEventListener(
            'change',
            handleAppState
        );

        return () => {
            subscription.unsubscribe();
            appStateSubscription.remove();
            supabase.auth.stopAutoRefresh();
        };
    }, []);

    const user = session?.user ?? null;

    return (
        <AuthContext.Provider
            value={{
                session,
                user,
                loading,
                isAuthenticated: user !== null,
                isCloudConfigured,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used within AuthProvider'
        );
    }

    return context;
}