import { useState } from 'react';
import { View, Text, TextInput, Button, ScrollView, KeyboardAvoidingView, StyleSheet, } from 'react-native';
import { getCloudErrorMessage } from '../../utils/errorMessages';
import { Controller, useForm } from 'react-hook-form';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PasswordInput from '../../components/PasswordInput';
import { login } from '../../services/authService';
import { validateEmail, validateLoginPassword, } from '../../utils/validation';
import { sharedStyles } from '../../styles/sharedStyles';
import { spacing, colors, radius } from '../../styles/theme';
import Feather from '@expo/vector-icons/Feather';


export default function LoginScreen({ navigation }) {
    const insets = useSafeAreaInsets();

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm({
        defaultValues: {
            email: '',
            password: '',
        },
    });

    async function handleLogin({ email, password }) {
        setError(null);
        setSubmitting(true);

        try {
            await login(email, password);
            navigation.goBack();
        } catch (error) {
            setError(
                getCloudErrorMessage(
                    error,
                    'Unable to sign in. Please try again.'
                )
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <KeyboardAvoidingView
            style={sharedStyles.container}
            behavior="height"
        >
            <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={[
                    sharedStyles.content,
                    {
                        paddingBottom: spacing.xl + insets.bottom,
                    },
                ]}
            >
                <View style={styles.header}>
                    <View style={styles.headerIcon}>
                        <Feather
                            name="log-in"
                            size={32}
                            color={colors.accent}
                        />
                    </View>

                    <Text style={styles.headerDescription}>
                        Sign in to access your cloud backup.
                    </Text>
                </View>

                <View style={styles.field}>
                    <Text style={sharedStyles.label} placeholderTextColor={colors.textSecondary}>
                        Email
                    </Text>

                    <Controller
                        control={control}
                        name="email"
                        rules={{
                            validate: value =>
                                validateEmail(value) || true,
                        }}
                        render={({
                            field: { value, onChange, onBlur },
                        }) => (
                            <TextInput
                                style={sharedStyles.input}
                                value={value}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                placeholder="Enter email"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                editable={!submitting}
                            />
                        )}
                    />

                    {errors.email && (
                        <Text style={sharedStyles.error}>
                            {errors.email.message}
                        </Text>
                    )}
                </View>

                <View style={styles.field}>
                    <Text style={sharedStyles.label}>
                        Password
                    </Text>

                    <Controller
                        control={control}
                        name="password"
                        rules={{
                            validate: value =>
                                validateLoginPassword(value) || true,
                        }}
                        render={({
                            field: { value, onChange, onBlur },
                        }) => (
                            <PasswordInput
                                value={value}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                editable={!submitting}
                            />
                        )}
                    />

                    {errors.password && (
                        <Text style={sharedStyles.error}>
                            {errors.password.message}
                        </Text>
                    )}
                </View>

                {error && (
                    <Text style={sharedStyles.error}>
                        {error}
                    </Text>
                )}

                <Button
                    title={submitting ? 'Signing in...' : 'Sign in'}
                    onPress={handleSubmit(handleLogin)}
                    disabled={submitting}
                    color={colors.primary}
                />

                <View style={styles.feedback}>
                    <Text
                        style={sharedStyles.error}
                        accessibilityLiveRegion="polite"
                    >
                        {error || ''}
                    </Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    header: {
        alignItems: 'center',
        gap: spacing.md,
        marginBottom: spacing.md,
    },

    headerIcon: {
        width: 72,
        height: 72,
        borderRadius: radius.large,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },

    headerDescription: {
        ...sharedStyles.description,
        textAlign: 'center',
    },

    field: {
        gap: spacing.sm,
    },

    feedback: {
        minHeight: 48,
    },
});
