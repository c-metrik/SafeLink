import { View, StyleSheet } from 'react-native';
import SOSStatusIndicator from './SOSStatusIndicator';
import { MAX_CONTACTS } from '../../constants/appConfig';
import { formatLocationAge } from '../../utils/locationAge';
import { spacing } from '../../styles/theme';


function getCellularPresentation(readiness) {
    const { deviceStatus, deviceError } = readiness;

    if (deviceError) {
        return {
            value: 'Unknown',
            status: 'warning',
        };
    }

    if (!deviceStatus) {
        return {
            value: 'Checking...',
            status: 'neutral',
        };
    }

    if (deviceStatus.airplaneModeEnabled) {
        return {
            value: 'Disabled',
            status: 'danger',
        };
    }

    switch (deviceStatus.cellularStatus) {
        case 'available':
            return {
                value: 'Available',
                status: 'success',
            };

        case 'unavailable':
            return {
                value: 'Unavailable',
                status: 'danger',
            };

        case 'emergency_only':
            return {
                value: 'Emergency only',
                status: 'danger',
            };

        case 'disabled':
            return {
                value: 'Disabled',
                status: 'danger',
            };

        default:
            return {
                value: 'Unknown',
                status: 'warning',
            };
    }
}

function getLocationPresentation(readiness) {
    const { locationState, locationAge } = readiness;

    const detail = locationAge !== null
        ? formatLocationAge(locationAge)
        : undefined;

    switch (locationState) {
        case 'fresh':
            return {
                value: 'Fresh',
                detail,
                status: 'success',
            };

        case 'outdated':
            return {
                value: 'Outdated',
                detail,
                status: 'warning',
            };

        case 'preparing':
            return {
                value: 'Acquiring...',
                status: 'neutral',
            };

        default:
            return {
                value: 'Unavailable',
                status: 'warning',
            };
    }
}

function getContactsPresentation(readiness) {
    const { contacts, error } = readiness;

    if (error) {
        return {
            value: 'Unknown',
            status: 'danger',
        };
    }

    const count = contacts.length;

    return {
        value: `${count} / ${MAX_CONTACTS}`,
        status: count > 0 ? 'success' : 'danger',
    };
}

export default function SOSStatusBar({ readiness }) {
    return (
        <View style={styles.container}>
            <SOSStatusIndicator
                icon="bar-chart"
                label="Cellular"
                {...getCellularPresentation(readiness)}
            />

            <SOSStatusIndicator
                icon="map-pin"
                label="Location"
                {...getLocationPresentation(readiness)}
            />

            <SOSStatusIndicator
                icon="users"
                label="Contacts"
                {...getContactsPresentation(readiness)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.md,
        gap: spacing.sm,
    },
});
