import { useEffect, useState } from 'react';
import { backupToCloud, restoreFromCloud, } from '../../services/backupService';
import { useAuth } from '../../context/AuthContext';
import { sharedStyles } from '../../styles/sharedStyles';
import { spacing, colors } from '../../styles/theme';
import { getProfile, saveProfile, } from '../../services/databaseService';
import { validateOwnerName } from '../../utils/validation';
import { logout } from '../../services/authService';
import { getCloudErrorMessage, } from '../../utils/errorMessages';
import {
    View,
    Text,
    TextInput,
    Button,
    KeyboardAvoidingView,
    ScrollView,
    StyleSheet,
    Alert,
} from 'react-native';

export default function ProfileScreen({ navigation }) {
    const [cloudOperation, setCloudOperation] = useState(null);
    const [cloudError, setCloudError] = useState(null);
    const [cloudMessage, setCloudMessage] = useState(null);
    const isCloudBusy = cloudOperation !== null;
    const { user, loading: authLoading, isAuthenticated, isCloudConfigured, } = useAuth();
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

    async function handleBackup() {
        setCloudError(null);
        setCloudMessage(null);
        setCloudOperation('backup');

        try {
            await backupToCloud();

            setCloudMessage('Cloud backup completed.');
        } catch (error) {
            setCloudError(
                getCloudErrorMessage(error, 'Backup could not be confirmed. Please try again.')
            );
        } finally {
            setCloudOperation(null);
        }
    }

    async function handleRestore() {
        setCloudError(null);
        setCloudMessage(null);
        setCloudOperation('restore');

        try {
            const snapshot = await restoreFromCloud();

            setName(snapshot.profile.name);
            setError(null);
            setMessage(null);

            setCloudMessage('Cloud backup restored.');
        } catch (error) {
            setCloudError(
                getCloudErrorMessage(error, 'Unable to restore backup. Please try again.')
            );
        } finally {
            setCloudOperation(null);
        }
    }

    async function handleLogout() {
        setCloudError(null);
        setCloudMessage(null);
        setCloudOperation('logout');

        try {
            await logout();
        } catch (error) {
            setCloudError(
                getCloudErrorMessage(error, 'Unable to sign out. Please try again.')
            );
        } finally {
            setCloudOperation(null);
        }
    }

    useEffect(() => {
        setCloudError(null);
        setCloudMessage(null);
    }, [user?.id]);

    function confirmBackup() {
        Alert.alert(
            'Back up to cloud?',
            'Your saved owner profile and trusted contacts will replace your existing cloud backup.',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Back up',
                    onPress: handleBackup,
                },
            ]
        );
    }

    function confirmRestore() {
        Alert.alert(
            'Restore from cloud?',
            'Your cloud backup will replace your current owner profile and trusted contacts on this device.',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Restore',
                    onPress: handleRestore,
                },
            ]
        );
    }

    function confirmLogout() {
        Alert.alert(
            'Sign out?',
            'Your local profile and trusted contacts will remain available on this device.',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Sign out',
                    onPress: handleLogout,
                },
            ]
        );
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
                    editable={!isCloudBusy && !saving}
                />

                <Button
                    title={saving ? 'Saving...' : 'Save profile'}
                    onPress={handleSave}
                    disabled={loading || saving}
                    color={colors.primary}
                />

                {error && (
                    <Text style={sharedStyles.error}>{error}</Text>
                )}

                {message && (
                    <Text style={sharedStyles.success}>{message}</Text>
                )}

                <View style={styles.accountSection}>
                    <Text style={sharedStyles.title}>
                        Cloud backup
                    </Text>

                    <Text style={sharedStyles.description}>
                        Create an account to back up and restore your
                        owner profile and trusted contacts.
                        An account is not required to use SafeLink.
                    </Text>

                    <Text style={sharedStyles.label}>
                        {!isCloudConfigured
                            ? 'Cloud backup unavailable'
                            : authLoading
                                ? 'Checking account...'
                                : isAuthenticated
                                    ? `Signed in as ${user.email}`
                                    : 'Not signed in'}
                    </Text>

                    {isCloudConfigured &&
                        !authLoading &&
                        !isAuthenticated && (
                            <>
                                <Button
                                    title="Sign in"
                                    onPress={() => navigation.navigate('Login')}
                                />

                                <Button
                                    title="Create account"
                                    onPress={() => navigation.navigate('Register')}
                                />
                            </>
                        )}

                    {isCloudConfigured && !authLoading && isAuthenticated && (
                        <>
                            <Button
                                title="View cloud backup"
                                onPress={() => navigation.navigate('CloudBackup')}
                                disabled={isCloudBusy || saving}
                            />
                            <Button
                                title={
                                    cloudOperation === 'backup'
                                        ? 'Backing up...'
                                        : 'Back up to cloud'
                                }
                                onPress={confirmBackup}
                                disabled={isCloudBusy || saving}
                            />

                            <Button
                                title={
                                    cloudOperation === 'restore'
                                        ? 'Restoring...'
                                        : 'Restore from cloud'
                                }
                                onPress={confirmRestore}
                                disabled={isCloudBusy || saving}
                            />

                            <Button
                                title={
                                    cloudOperation === 'logout'
                                        ? 'Signing out...'
                                        : 'Sign out'
                                }
                                onPress={confirmLogout}
                                disabled={isCloudBusy || saving}
                                color={colors.danger}
                            />
                        </>
                    )}

                    {cloudError && (
                        <Text style={sharedStyles.error}>
                            {cloudError}
                        </Text>
                    )}

                    {cloudMessage && (
                        <Text style={sharedStyles.success}>
                            {cloudMessage}
                        </Text>
                    )}
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    accountSection: {
        marginTop: spacing.xl,
        paddingTop: spacing.xl,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        gap: spacing.md,
    },
});