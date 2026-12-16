import { Pressable, Text, StyleSheet, useWindowDimensions, } from 'react-native';
import { colors, spacing, fontSize, fontWeight, radius, } from '../../styles/theme';


export default function SOSButton({
    title,
    subtitle,
    description,
    backgroundColor,
    textColor = colors.textInverse,
    disabled = false,
    onPressIn,
    onPressOut,
}) {
    const { width } = useWindowDimensions();

    const size = Math.min(width - spacing.xxl * 2, 300);

    return (
        <Pressable
            style={[
                styles.button,
                {
                    width: size,
                    height: size,
                    backgroundColor,
                },
            ]}
            disabled={disabled}
            onPressIn={onPressIn}
            onPressOut={onPressOut}
            accessibilityRole="button"
            accessibilityLabel={
                [title, subtitle, description]
                    .filter(Boolean)
                    .join('. ')
            }
            accessibilityState={{ disabled }}
        >
            <Text style={[styles.title, { color: textColor }]}>
                {title}
            </Text>

            {subtitle && (
                <Text
                    style={[
                        styles.subtitle,
                        { color: textColor },
                    ]}
                >
                    {subtitle}
                </Text>
            )}

            {description && (
                <Text
                    style={[
                        styles.description,
                        { color: textColor },
                    ]}
                >
                    {description}
                </Text>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        borderRadius: radius.full,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.lg,
        gap: spacing.xs,
    },
    title: {
        fontSize: fontSize.sos,
        fontWeight: fontWeight.bold,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: fontSize.subtitle,
        fontWeight: fontWeight.medium,
        textAlign: 'center',
    },
    description: {
        fontSize: fontSize.body,
        textAlign: 'center',
    },
});
