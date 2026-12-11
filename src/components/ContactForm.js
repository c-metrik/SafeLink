import { View, Text, TextInput, Button } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useEffect } from 'react';

import {
    validateContactName,
    validatePhoneNumber,
    normalizePhoneNumber,
} from '../utils/validation';

import { MAX_CONTACT_NAME_LENGTH } from '../constants/appConfig';
import { sharedStyles } from '../styles/sharedStyles';
import { colors, spacing } from '../styles/theme';

export default function ContactForm({
    initialName = '',
    initialPhone = '',
    onSubmit,
    submitLabel = 'Save contact',
    saving = false,
}) {
    const { control, handleSubmit, setValue, formState: { errors }, } = useForm({ defaultValues: { name: initialName, phone: initialPhone, }, });
    
    useEffect(() => {
        setValue('phone', initialPhone, {
            shouldValidate: false,
        });
    }, [initialPhone, setValue]);

    function submitForm(data) {
        return onSubmit({
            name: data.name.trim(),
            phone: normalizePhoneNumber(data.phone),
        });
    }

    return (
        <View style={{ gap: spacing.lg }}>
            <Text style={sharedStyles.label}>
                Contact name
            </Text>

            <Controller
                control={control}
                name="name"
                rules={{
                    validate: (value) =>
                        validateContactName(value) || true,
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={sharedStyles.input}
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        placeholder="Enter contact name"
                        placeholderTextColor={colors.textSecondary}
                        autoCapitalize="words"
                        maxLength={MAX_CONTACT_NAME_LENGTH}
                        editable={!saving}
                    />
                )}
            />

            {errors.name && (
                <Text style={sharedStyles.error}>
                    {errors.name.message}
                </Text>
            )}

            <Text style={sharedStyles.label}>
                Phone number
            </Text>

            <Controller
                control={control}
                name="phone"
                rules={{
                    validate: (value) =>
                        validatePhoneNumber(value) || true,
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={sharedStyles.input}
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        placeholder="+359..."
                        placeholderTextColor={colors.textSecondary}
                        keyboardType="phone-pad"
                        editable={!saving}
                    />
                )}
            />

            {errors.phone && (
                <Text style={sharedStyles.error}>
                    {errors.phone.message}
                </Text>
            )}

            <Button
                title={saving ? 'Saving...' : submitLabel}
                color={colors.primary}
                onPress={handleSubmit(submitForm)}
                disabled={saving}
            />
        </View>
    );
}