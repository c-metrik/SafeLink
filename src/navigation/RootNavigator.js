import { Button } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SOSScreen from '../screens/emergency/SOSScreen';
import SettingsNavigator from './SettingsNavigator';
import EditContactScreen from '../screens/contacts/EditContactScreen';
import ImportContactScreen from '../screens/contacts/ImportContactScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="SOS">
      <Stack.Screen
        name="SOS"
        component={SOSScreen}
        options={({ navigation }) => ({
          title: 'SafeLink',
          headerRight: () => (
            <Button
              title="Settings"
              onPress={() => navigation.navigate('Settings')}
            />
          ),
        })}
      />

      <Stack.Screen
        name="EditContact"
        component={EditContactScreen}
        options={{ title: 'Edit contact' }}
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