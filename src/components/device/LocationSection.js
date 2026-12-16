import { View, StyleSheet } from 'react-native';
import DeviceSection from '../DeviceSection';
import StatusRow from '../StatusRow';
import DetailRow from '../DetailRow';
import { formatLocationAge } from '../../utils/locationAge';
import { colors, spacing, radius, } from '../../styles/theme';
import ResolutionButton from './ResolutionButton';
import { resolveLocationPermission, } from '../../services/permissionService';
import { enableLocationServices, } from '../../services/locationService';


export default function LocationSection({
    location,
    locationAge,
    locationState,
    locationStatus,
    locationError,
    locationWatcherError,
}) {
    let value;
    let status;
    let description;

    switch (locationState) {
        case 'fresh':
            value = 'Fresh';
            status = 'success';
            break;

        case 'outdated':
            value = 'Outdated';
            status = 'warning';
            description = 'Last known coordinates are retained.';
            break;

        case 'preparing':
            value = 'Acquiring...';
            status = 'neutral';
            description = 'Waiting for acceptable coordinates.';
            break;

        default:
            value = 'Unavailable';
            status = 'warning';
            description = 'SOS can be activated without location.';
    }

    if (locationError) {
        description = locationError;
    } else if (locationWatcherError) {
        description = locationWatcherError;
    }

    const permissionLabel = locationStatus
        ? locationStatus.permissionGranted
            ? 'Granted'
            : 'Not granted'
        : 'Unknown';

    const servicesLabel = locationStatus
        ? locationStatus.enabled
            ? 'Enabled'
            : 'Disabled'
        : 'Unknown';

    const accuracyLabel = location
        ? `${Math.round(location.coords.accuracy)} m`
        : 'Unavailable';

    const ageLabel = location && locationAge !== null
        ? formatLocationAge(locationAge)
        : 'Unavailable';

    return (
        <DeviceSection>
            <StatusRow
                icon="map-pin"
                label="Location"
                value={value}
                status={status}
                description={description}
            />

            <View style={styles.details}>
                <DetailRow
                    label="Location permission"
                    value={permissionLabel}
                />

                <DetailRow
                    label="Location services"
                    value={servicesLabel}
                />

                <DetailRow
                    label="Accuracy"
                    value={accuracyLabel}
                />

                <DetailRow
                    label="Last update"
                    value={ageLabel}
                />
            </View>
            {locationStatus &&
                !locationStatus.permissionGranted && (
                    <ResolutionButton
                        title="Allow location access"
                        onAction={resolveLocationPermission}
                    />
                )
            }

            {locationStatus && !locationStatus.enabled && (
                <ResolutionButton
                    title="Enable location"
                    onAction={enableLocationServices}
                />
            )}
        </DeviceSection>
    );
}

const styles = StyleSheet.create({
    details: {
        backgroundColor: colors.surface,
        borderRadius: radius.medium,
        padding: spacing.md,
        gap: spacing.sm,
    },
});
