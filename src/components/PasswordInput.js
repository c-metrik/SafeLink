import { useState } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import IconButton from './IconButton';
import { colors, spacing, fontSize } from '../styles/theme';
import { sharedStyles } from '../styles/sharedStyles';


export default function PasswordInput({
    value,
    onChangeText,
    onBlur,
    placeholder = 'Enter password',
    editable = true,
}) {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <View style={[sharedStyles.input, styles.container]}>
            <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                onBlur={onBlur}
                placeholder={placeholder}
                placeholderTextColor={colors.textSecondary}
                secureTextEntry={!isVisible}
                autoCapitalize="none"
                autoCorrect={false}
                editable={editable}
            />

            <IconButton
                name={isVisible ? 'eye-off' : 'eye'}
                color={colors.textSecondary}
                onPress={() => setIsVisible(previous => !previous)}
                accessibilityLabel={
                    isVisible ? 'Hide password' : 'Show password'
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 0,
        paddingRight: spacing.xs,
    },
    input: {
        flex: 1,
        color: colors.text,
        fontSize: fontSize.body,
        paddingVertical: spacing.md,
    },
});
