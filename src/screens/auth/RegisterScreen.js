import { useState } from 'react';
import { View, Text, TextInput, Button, ScrollView, KeyboardAvoidingView, StyleSheet, } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getCloudErrorMessage } from '../../utils/errorMessages';
import PasswordInput from '../../components/PasswordInput';
import PasswordRequirements from '../../components/PasswordRequirements';
import { register } from '../../services/authService';
import { validateEmail, validatePassword, validatePasswordConfirmation, } from '../../utils/validation';
import { sharedStyles } from '../../styles/sharedStyles';
import { spacing, colors, radius } from '../../styles/theme';
import Feather from '@expo/vector-icons/Feather';


export default function RegisterScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const {
        control,
        handleSubmit,
        watch,
        getValues,
        formState: { errors },
    } = useForm({
        defaultValues: {
            email: '',
            password: '',
            confirmPassword: '',
        },
    });

    const password = watch('password');

    async function handleRegister({ email, password }) {
        setError(null);
        setSubmitting(true);

        try {
            const data = await register(email, password);

            if (!data.session) {
                setError(
                    'Check your email to confirm your account.'
                );
                return;
            }

            navigation.goBack();
        } catch (error) {
            setError(
                getCloudErrorMessage(error, 'Unable to create account. Please try again.')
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
                            name="user-plus"
                            size={32}
                            color={colors.accent}
                        />
                    </View>

                    <Text style={styles.headerDescription}>
                        Create an account to back up your profile and trusted contacts and restore them on any device.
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
                                validatePassword(value) || true,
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

                    <PasswordRequirements password={password} />

                    {errors.password && (
                        <Text style={sharedStyles.error}>
                            {errors.password.message}
                        </Text>
                    )}
                </View>

                <View style={styles.field}>
                    <Text style={sharedStyles.label}>
                        Confirm password
                    </Text>

                    <Controller
                        control={control}
                        name="confirmPassword"
                        rules={{
                            validate: value =>
                                validatePasswordConfirmation(
                                    value,
                                    getValues('password')
                                ) || true,
                        }}
                        render={({
                            field: { value, onChange, onBlur },
                        }) => (
                            <PasswordInput
                                value={value}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                placeholder="Repeat password"
                                editable={!submitting}
                            />
                        )}
                    />

                    {errors.confirmPassword && (
                        <Text style={sharedStyles.error}>
                            {errors.confirmPassword.message}
                        </Text>
                    )}
                </View>

                {error && (
                    <Text style={sharedStyles.error}>
                        {error}
                    </Text>
                )}

                <Button
                    title={
                        submitting
                            ? 'Creating account...'
                            : 'Create account'
                    }
                    onPress={handleSubmit(handleRegister)}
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
