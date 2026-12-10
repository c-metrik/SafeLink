import { View, Text, StyleSheet } from 'react-native';

import {
  colors,
  fontSize,
  fontWeight,
  radius,
} from '../../styles/theme';

import { sharedStyles } from '../../styles/sharedStyles';

export default function SOSScreen() {
  return (
    <View style={[
      sharedStyles.container,
      sharedStyles.centered
    ]}>
      <View style={styles.sosButton}>
        <Text style={styles.sosText}>SOS</Text>
        <Text style={styles.instruction}>Preparing...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sosButton: {
    width: 280,
    height: 280,
    borderRadius: radius.full,
    backgroundColor: colors.sosPreparing,
    justifyContent: 'center',
    alignItems: 'center',
  },

  sosText: {
    fontSize: fontSize.sos,
    fontWeight: fontWeight.bold,
    color: colors.textInverse,
  },

  instruction: {
    fontSize: fontSize.body,
    color: colors.textInverse,
  },
});