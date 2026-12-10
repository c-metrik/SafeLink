import { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Button,
    KeyboardAvoidingView,
    ScrollView,
} from 'react-native';

import { sharedStyles } from '../../styles/sharedStyles';
import { colors } from '../../styles/theme';

import {
    getProfile,
    saveProfile,
} from '../../services/databaseService';

import { validateOwnerName } from '../../utils/validation';

export default function ProfileScreen() {
    const [name, setName] = useState('');
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        async function loadProfile() {
            try {
                const profile = await getProfile();

                if (profile) {
                    setName(profile.name);
                }
            } catch (error) {
                setError('Unable to load profile.');
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, []);

    async function handleSave() {
        setError(null);
        setMessage(null);

        const validationError = validateOwnerName(name);

        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setSaving(true);
            await saveProfile(name.trim());
            setName(name.trim());
            setMessage('Profile saved.');
        } catch (error) {
            setError('Unable to save profile.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <KeyboardAvoidingView
            style={sharedStyles.container}
            behavior="height"
        >
            <ScrollView
                contentContainerStyle={sharedStyles.content}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={sharedStyles.title}>Owner profile</Text>

                <Text style={sharedStyles.description}>
                    Your name will be included in emergency SMS messages.
                </Text>

                <Text style={sharedStyles.label}>Your name</Text>

                <TextInput
                    style={sharedStyles.input}
                    value={name}
                    onChangeText={(value) => {
                        setName(value);
                        setError(null);
                        setMessage(null);
                    }}
                    placeholder="Enter your name"
                    placeholderTextColor={colors.textSecondary}
                    autoCapitalize="words"
                    maxLength={30}
                    editable={!loading && !saving}
                />

                {error && (
                    <Text style={sharedStyles.error}>{error}</Text>
                )}

                {message && (
                    <Text style={sharedStyles.success}>{message}</Text>
                )}

                <Button
                    title={saving ? 'Saving...' : 'Save profile'}
                    onPress={handleSave}
                    disabled={loading || saving}
                    color={colors.primary}
                />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}