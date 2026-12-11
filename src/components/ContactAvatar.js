import { View, Text, StyleSheet } from 'react-native';

import {
    colors,
    radius,
    fontSize,
    fontWeight,
} from '../styles/theme';

export default function ContactAvatar({ name }) {
    const initial = name?.trim().charAt(0).toUpperCase() || '?';

    return (
        <View style={styles.avatar}>
            <Text style={styles.avatarText}>
                {initial}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    avatar: {
        width: 96,
        height: 96,
        borderRadius: radius.full,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },

    avatarText: {
        fontSize: fontSize.heading,
        fontWeight: fontWeight.bold,
        color: colors.textInverse,
    },
});