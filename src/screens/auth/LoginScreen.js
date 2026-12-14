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

import { getCloudErrorMessage } from '../../utils/errorMessages';

import { Controller, useForm } from 'react-hook-form';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PasswordInput from '../../components/PasswordInput';
import { login } from '../../services/authService';

import {
    validateEmail,
    validateLoginPassword,
} from '../../utils/validation';

import { sharedStyles } from '../../styles/sharedStyles';
import { spacing } from '../../styles/theme';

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
                getCloudErrorMessage(error), 'Unable to sign in. Please try again.'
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
                    Sign in
                </Text>

                <Text style={sharedStyles.description}>
                    Sign in to access your cloud backup.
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