import { View, Text, StyleSheet } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, spacing, fontSize, fontWeight, } from '../../styles/theme';

export default function ReadinessSummary({
    isPreparing,
    canActivateSOS,
    blockingReasons,
    transmissionMode,
    locationState,
}) {
    const isLimited =
        transmissionMode === 'manual' ||
        locationState !== 'fresh';

    let icon;
    let color;
    let title;
    let description;

    if (blockingReasons.length > 0) {
        icon = 'alert-circle';
        color = colors.danger;
        title = 'Emergency activation unavailable';
        description = blockingReasons.join('\n');
    } else if (isPreparing) {
        icon = 'clock';
        color = colors.textSecondary;
        title = 'Preparing device';
        description = 'Checking operational requirements.';
    } else if (!canActivateSOS) {
        icon = 'alert-circle';
        color = colors.warning;
        title = 'Device not ready';
        description = 'Check the device requirements below.';
    } else if (isLimited) {
        icon = 'alert-triangle';
        color = colors.warning;
        title = 'Ready with limitations';
        description = 'Emergency activation is available.';
    } else {
        icon = 'check-circle';
        color = colors.success;
        title = 'Ready for emergency activation';
        description = 'All essential requirements satisfied.';
    }

    return (
        <View style={styles.container}>
            <Feather
                name={icon}
                size={24}
                color={color}
            />

            <View style={styles.content}>
                <Text style={styles.title}>
                    {title}
                </Text>

                <Text style={styles.description}>
                    {description}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    content: {
        flex: 1,
        gap: spacing.xs,
    },
    title: {
        color: colors.text,
        fontSize: fontSize.body,
        fontWeight: fontWeight.semibold,
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSize.small,
    },
});
