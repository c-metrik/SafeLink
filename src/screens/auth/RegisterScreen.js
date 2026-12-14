import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Button,
    ScrollView,
    KeyboardAvoidingView,
    StyleSheet,
} from 'react-native';

import { Controller, useForm } from 'react-hook-form';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getCloudErrorMessage } from '../../utils/errorMessages';

import PasswordInput from '../../components/PasswordInput';
import PasswordRequirements from '../../components/PasswordRequirements';

import { register } from '../../services/authService';

import {
    validateEmail,
    validatePassword,
    validatePasswordConfirmation,
} from '../../utils/validation';

import { sharedStyles } from '../../styles/sharedStyles';
import { spacing } from '../../styles/theme';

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
                getCloudErrorMessage(error), 'Unable to create account. Please try again.'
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
                <Text style={sharedStyles.title}>
                    Create account
                </Text>

                <Text style={sharedStyles.description}>
                    Create an account to back up and restore
                    your SafeLink profile and trusted contacts.
                </Text>

                <View style={styles.field}>
                    <Text style={sharedStyles.label}>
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
                />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    field: {
        gap: spacing.sm,
    },
});