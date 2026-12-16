import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, fontSize, } from '../styles/theme';


export default function DetailRow({ label, value }) {
    return (
        <View style={styles.row}>
            <Text style={styles.label}>
                {label}
            </Text>

            <Text style={styles.value}>
                {value}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: spacing.md,
    },
    label: {
        flex: 1,
        color: colors.textSecondary,
        fontSize: fontSize.small,
    },
    value: {
        flexShrink: 1,
        color: colors.text,
        fontSize: fontSize.small,
        textAlign: 'right',
    },
});
