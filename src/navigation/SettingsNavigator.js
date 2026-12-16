import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ContactsScreen from '../screens/contacts/ContactsScreen';
import ProfileScreen from '../screens/settings/ProfileScreen';
import DeviceScreen from '../screens/settings/DeviceScreen';
import Feather from '@expo/vector-icons/Feather';
import { colors, fontSize, fontWeight, } from '../styles/theme';


const Tab = createBottomTabNavigator();

const tabIcons = {
    Contacts: 'users',
    Profile: 'user',
    Device: 'smartphone',
};

export default function SettingsNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,

                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    elevation: 0,
                },

                tabBarActiveTintColor: colors.accent,
                tabBarInactiveTintColor: colors.textSecondary,

                tabBarLabelStyle: {
                    fontSize: fontSize.small,
                    fontWeight: fontWeight.medium,
                },

                tabBarIcon: ({ color, size }) => (
                    <Feather
                        name={tabIcons[route.name]}
                        size={size}
                        color={color}
                    />
                ),
            })}
        >
            <Tab.Screen
                name="Device"
                component={DeviceScreen}
            />
            <Tab.Screen
                name="Contacts"
                component={ContactsScreen}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
            />
        </Tab.Navigator>
    );
}
