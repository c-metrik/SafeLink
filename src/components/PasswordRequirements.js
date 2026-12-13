import { View, Text, StyleSheet } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { getPasswordRequirements } from '../utils/validation';

import {
    colors,
    spacing,
    fontSize,
} from '../styles/theme';

export default function PasswordRequirements({ password = '' }) {
    const requirements = getPasswordRequirements(password);

    return (
        <View style={styles.container}>
            {requirements.map(({ label, valid }) => (
                <View key={label} style={styles.requirement}>
                    <Feather
                        name={valid ? 'check-circle' : 'circle'}
                        size={16}
                        color={
                            valid
                                ? colors.success
                                : colors.textSecondary
                        }
                    />

                    <Text
                        style={[
                            styles.label,
                            valid && styles.valid,
                        ]}
                    >
                        {label}
                    </Text>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.xs,
    },
    requirement: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    label: {
        fontSize: fontSize.small,
        color: colors.textSecondary,
    },
    valid: {
        color: colors.success,
    },
});