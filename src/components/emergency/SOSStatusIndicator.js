import { View, Text, StyleSheet } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, spacing, fontSize, fontWeight, } from '../../styles/theme';


export default function SOSStatusIndicator({
    icon,
    label,
    value,
    detail,
    status = 'neutral',
}) {
    const color = statusColors[status];

    return (
        <View style={styles.container}>
            <Feather
                name={icon}
                size={28}
                color={color}
            />

            <Text style={styles.label}>
                {label}
            </Text>

            <Text style={[styles.value, { color }]}>
                {value}
            </Text>

            {detail && (
                <Text style={styles.detail}>
                    {detail}
                </Text>
            )}
        </View>
    );
}


const statusColors = {
    success: colors.success,
    warning: colors.warning,
    danger: colors.danger,
    neutral: colors.textSecondary,
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        gap: spacing.xs,
    },
    label: {
        fontSize: fontSize.body,
        fontWeight: fontWeight.medium,
        color: colors.text,
        textAlign: 'center',
    },
    value: {
        fontSize: fontSize.small,
        fontWeight: fontWeight.medium,
        textAlign: 'center',
    },
    detail: {
        fontSize: fontSize.small,
        color: colors.textSecondary,
        textAlign: 'center',
    },
});