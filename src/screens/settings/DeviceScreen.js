import { ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReadiness } from '../../context/DeviceReadinessContext';
import ReadinessSummary from '../../components/device/ReadinessSummary';
import CellularSection from '../../components/device/CellularSection';
import SmsSection from '../../components/device/SmsSection';
import LocationSection from '../../components/device/LocationSection';
import ConfigurationSection from '../../components/device/ConfigurationSection';
import { sharedStyles } from '../../styles/sharedStyles';
import { spacing } from '../../styles/theme';


export default function DeviceScreen({ navigation }) {
    const readiness = useReadiness();
    const insets = useSafeAreaInsets();

    return (
        <ScrollView
            style={sharedStyles.container}
            contentContainerStyle={[
                sharedStyles.content,
                {
                    gap: spacing.lg,
                    paddingBottom: spacing.xl + insets.bottom,
                },
            ]}
        >
            <Text style={sharedStyles.title}>
                Device status:
            </Text>

            <ReadinessSummary
                isPreparing={readiness.isPreparing}
                canActivateSOS={readiness.canActivateSOS}
                blockingReasons={readiness.blockingReasons}
                transmissionMode={readiness.transmissionMode}
                locationState={readiness.locationState}
            />

            <CellularSection
                deviceStatus={readiness.deviceStatus}
                deviceError={readiness.deviceError}
            />

            <SmsSection
                deviceStatus={readiness.deviceStatus}
                transmissionMode={readiness.transmissionMode}
                deviceError={readiness.deviceError}
            />

            <LocationSection
                location={readiness.location}
                locationAge={readiness.locationAge}
                locationState={readiness.locationState}
                locationStatus={readiness.locationStatus}
                locationError={readiness.locationError}
                locationWatcherError={readiness.locationWatcherError}
            />

            <ConfigurationSection
                profile={readiness.profile}
                contacts={readiness.contacts}
                isPreparing={readiness.isPreparing}
                error={readiness.error}
                onConfigureContacts={() => navigation.navigate('Contacts')}
                onConfigureProfile={() => navigation.navigate('Profile')}
            />
        </ScrollView>
    );
}
