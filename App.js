import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import { DeviceReadinessProvider } from './src/context/DeviceReadinessContext';
import { navigationTheme } from './src/styles/navigationTheme';
import { NavigationBar } from 'expo-navigation-bar';
import { sharedStyles } from './src/styles/sharedStyles';
import { colors, spacing } from './src/styles/theme';
import RootNavigator from './src/navigation/RootNavigator';
import { initializeDatabase } from './src/services/databaseService';


export default function App() {
    const [isReady, setIsReady] = useState(false);
    const [error, setError] = useState(null);
    const navigationRef = useNavigationContainerRef();

    const [activeScreen, setActiveScreen] = useState(null);
    function updateActiveScreen() {
        const route = navigationRef.getCurrentRoute();

        setActiveScreen(route?.name ?? null);
    }

    const isMonitoringEnabled =
        activeScreen === 'SOS' ||
        activeScreen === 'Device';

    useEffect(() => {
        async function initialize() {
            try {
                await initializeDatabase();
                setIsReady(true);
            } catch (error) {
                console.error('Database initialization failed:', error.stack);
                setError('Unable to initialize local storage.');
            }
        }

        initialize();
    }, []);

    if (error) {
        return (
            <View style={[
                sharedStyles.container,
                sharedStyles.centered,
                { gap: spacing.md }
            ]}>
                <Text>{error}</Text>
            </View>
        );
    }

    if (!isReady) {
        return (
            <View style={[
                sharedStyles.container,
                sharedStyles.centered,
                { gap: spacing.md }
            ]}>
                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />
                <Text>Preparing SafeLink...</Text>
            </View>
        );
    }

    return (
        <SafeAreaProvider>
            <AuthProvider>
                <DeviceReadinessProvider isMonitoringEnabled={isMonitoringEnabled}>
                    <NavigationContainer ref={navigationRef} theme={navigationTheme} onReady={updateActiveScreen} onStateChange={updateActiveScreen}>
                        <StatusBar style="light" />
                        <NavigationBar style="light" />
                        <RootNavigator />
                    </NavigationContainer>
                </DeviceReadinessProvider>
            </AuthProvider>
        </SafeAreaProvider>
    );
}
