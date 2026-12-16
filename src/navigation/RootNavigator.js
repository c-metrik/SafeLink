import { createNativeStackNavigator } from '@react-navigation/native-stack';
import RegisterScreen from '../screens/auth/RegisterScreen';
import { useAuth } from '../context/AuthContext';
import CloudBackupScreen from '../screens/settings/CloudBackupScreen';
import IconButton from '../components/IconButton';
import SOSScreen from '../screens/emergency/SOSScreen';
import SettingsNavigator from './SettingsNavigator';
import EditContactScreen from '../screens/contacts/EditContactScreen';
import ImportContactScreen from '../screens/contacts/ImportContactScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import { colors, fontSize, fontWeight, } from '../styles/theme';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
    const { isAuthenticated } = useAuth();

    return (
        <Stack.Navigator initialRouteName="SOS"
            screenOptions={{
                headerStyle: {
                    backgroundColor: colors.primaryDark,
                },
                headerTintColor: colors.textInverse,
                headerTitleStyle: {
                    fontSize: fontSize.title,
                    fontWeight: fontWeight.medium,
                },
                headerShadowVisible: false,
                contentStyle: {
                    backgroundColor: colors.background,
                },
            }}
        >
            <Stack.Screen
                name="SOS"
                component={SOSScreen}
                options={({ navigation }) => ({
                    title: 'SafeLink',
                    headerRight: () => (
                        <IconButton
                            color={colors.textInverse}
                            name="settings"
                            onPress={() => navigation.navigate('Settings')}
                            accessibilityLabel="Settings"
                        />
                    ),
                })}
            />

            {isAuthenticated && (
                <Stack.Screen
                    name="CloudBackup"
                    component={CloudBackupScreen}
                    options={{ title: 'Cloud backup details' }}
                />
            )}

            <Stack.Screen
                name="Register"
                component={RegisterScreen}
                options={{ title: 'Create account' }}
            />

            <Stack.Screen
                name="EditContact"
                component={EditContactScreen}
                options={{ title: 'Edit contact' }}
            />

            <Stack.Screen
                name="Login"
                component={LoginScreen}
                options={{ title: 'Sign in' }}
            />

            <Stack.Screen
                name="ImportContact"
                component={ImportContactScreen}
                options={{ title: 'Import contact' }}
            />

            <Stack.Screen
                name="Settings"
                component={SettingsNavigator}
                options={{ title: 'Settings' }}
            />
        </Stack.Navigator>
    );
}
