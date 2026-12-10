import { View, Text, StyleSheet } from 'react-native';

export default function SOSScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.sosButton}>
        <Text style={styles.sosText}>SOS</Text>
        <Text style={styles.instruction}>Preparing...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sosButton: {
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#9ca3af',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sosText: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  instruction: {
    fontSize: 16,
    color: '#ffffff',
  },
});