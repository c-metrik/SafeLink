import { View, StyleSheet } from 'react-native';
import { colors, spacing } from '../styles/theme';

export default function DeviceSection({ children }) {
    return (
        <View style={styles.container}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: spacing.lg,
        gap: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
});
