import { StyleSheet } from 'react-native';

import {
    colors,
    spacing,
    fontSize,
    fontWeight,
    radius,
} from './theme';

export const sharedStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },

    content: {
        padding: spacing.xl,
        gap: spacing.lg,
    },

    centered: {
        justifyContent: 'center',
        alignItems: 'center',
    },

    title: {
        fontSize: fontSize.title,
        fontWeight: fontWeight.bold,
        color: colors.text,
    },

    description: {
        fontSize: fontSize.body,
        color: colors.textSecondary,
    },

    label: {
        fontSize: fontSize.body,
        fontWeight: fontWeight.medium,
        color: colors.text,
    },

    input: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.medium,
        padding: spacing.md,
        fontSize: fontSize.body,
        color: colors.text,
    },

    error: {
        color: colors.danger,
    },

    success: {
        color: colors.success,
    },
});