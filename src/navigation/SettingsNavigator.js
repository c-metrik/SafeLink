import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import ContactsScreen from '../screens/contacts/ContactsScreen';
import ProfileScreen from '../screens/settings/ProfileScreen';
import DeviceScreen from '../screens/settings/DeviceScreen';

const Tab = createBottomTabNavigator();

export default function SettingsNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen
        name="Contacts"
        component={ContactsScreen}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
      />
      <Tab.Screen
        name="Device"
        component={DeviceScreen}
      />
    </Tab.Navigator>
  );
}