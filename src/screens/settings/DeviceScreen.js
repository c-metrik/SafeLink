import { ScrollView, Text } from 'react-native';
import { useReadiness } from '../../context/DeviceReadinessContext';
import { sharedStyles } from '../../styles/sharedStyles';

export default function DeviceScreen() {
  const readiness = useReadiness();

  return (
    <ScrollView
      style={sharedStyles.container}
      contentContainerStyle={sharedStyles.content}
    >
      <Text style={sharedStyles.title}>
        Device readiness
      </Text>

      <Text selectable>
        {JSON.stringify(readiness, null, 2)}
      </Text>
    </ScrollView>
  );
}