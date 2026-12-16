import { View, Text, StyleSheet } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, spacing, fontSize, fontWeight, } from '../styles/theme';


export default function StatusRow({ icon, label, value, status = 'neutral', description, }) {
    const statusColors = {
        success: colors.success,
        warning: colors.warning,
        danger: colors.danger,
        neutral: colors.textSecondary,
    };

    const statusColor =
        statusColors[status] ?? colors.textSecondary;

    return (
        <View style={styles.container}>
            <View style={styles.row}>
                <Feather
                    name={icon}
                    size={22}
                    color={colors.text}
                />

                <Text style={styles.label}>
                    {label}
                </Text>

                <Text
                    style={[
                        styles.value,
                        { color: statusColor },
                    ]}
                >
                    {value}
                </Text>
            </View>

            {description ? (
                <Text style={styles.description}>
                    {description}
                </Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.sm,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    label: {
        flex: 1,
        color: colors.text,
        fontSize: fontSize.body,
        fontWeight: fontWeight.semibold,
    },
    value: {
        flexShrink: 1,
        textAlign: 'right',
        fontSize: fontSize.body,
        fontWeight: fontWeight.medium,
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSize.small,
    },
});
