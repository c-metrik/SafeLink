import { Pressable, StyleSheet } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, radius } from '../styles/theme';


export default function IconButton({
    name,
    onPress,
    color = colors.primary,
    size = 28,
    accessibilityLabel,
    disabled = false,
}) {
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityState={{ disabled }}
            style={({ pressed }) => [
                styles.button,
                pressed && styles.pressed,
                disabled && styles.disabled,
            ]}
        >
            <Feather
                name={name}
                size={size}
                color={color}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        width: 48,
        height: 48,
        borderRadius: radius.medium,
        justifyContent: 'center',
        alignItems: 'center',
    },

    pressed: {
        backgroundColor: colors.surface,
    },

    disabled: {
        opacity: 0.4,
    },
});
