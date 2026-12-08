import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  PermissionsAndroid,
  ScrollView,
} from 'react-native';

import * as Location from 'expo-location';
import SafelinkSms from './modules/safelink-sms/src/SafelinkSmsModule';

export default function App() {
  const [phone, setPhone] = useState('');
  const [coordinates, setCoordinates] = useState(null);
  const [status, setStatus] = useState('Ready');

  const checkSmsSupport = async () => {
    try {
      const supported = await SafelinkSms.isSmsSupported();

      setStatus(
        supported ? 'SMS supported' : 'SMS not supported'
      );
    } catch (error) {
      setStatus(error.message);
    }
  };

  const getLocation = async () => {
    try {
      setStatus('Requesting location permission...');

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setStatus('Location permission denied');
        return;
      }

      setStatus('Getting GPS coordinates...');

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setCoordinates(location.coords);
      setStatus('Location acquired');
    } catch (error) {
      setStatus(error.message);
    }
  };

  const sendTestSms = async () => {
    try {
      if (!phone.trim()) {
        setStatus('Enter a phone number');
        return;
      }

      if (!coordinates) {
        setStatus('Get your location first');
        return;
      }

      const permission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.SEND_SMS
      );

      if (permission !== PermissionsAndroid.RESULTS.GRANTED) {
        setStatus('SMS permission denied');
        return;
      }

      const { latitude, longitude } = coordinates;

      const mapUrl =
        `https://www.google.com/maps/search/?api=1&query=${latitude}%2C${longitude}`;

      const message =
        `SafeLink TEST - Not an emergency.\n` +
        `Location: ${latitude}, ${longitude}\n` +
        mapUrl;

      await SafelinkSms.sendSMS(phone.trim(), message);

      setStatus('SMS submitted to Android');
    } catch (error) {
      setStatus(error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>SafeLink</Text>
      <Text>Native functionality test</Text>

      <Button
        title="Check SMS support"
        onPress={checkSmsSupport}
      />

      <Button
        title="Get GPS location"
        onPress={getLocation}
      />

      {coordinates && (
        <View>
          <Text>Latitude: {coordinates.latitude}</Text>
          <Text>Longitude: {coordinates.longitude}</Text>
          <Text>Accuracy: {coordinates.accuracy} m</Text>
        </View>
      )}

      <TextInput
        style={styles.input}
        placeholder="Recipient phone number"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <Button
        title="Send test SMS"
        onPress={sendTestSms}
      />

      <Text style={styles.status}>{status}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 20,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  status: {
    fontSize: 16,
    color: '#555555',
  },
});