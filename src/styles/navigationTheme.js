import { DarkTheme } from '@react-navigation/native';
import { colors } from './theme';


export const navigationTheme = {
    ...DarkTheme,

    colors: {
        ...DarkTheme.colors,

        primary: colors.accent,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.danger,
    },
};
