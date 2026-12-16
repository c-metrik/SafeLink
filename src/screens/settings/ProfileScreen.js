import { useEffect, useState } from 'react';
import { backupToCloud, restoreFromCloud, } from '../../services/backupService';
import { useAuth } from '../../context/AuthContext';
import { sharedStyles } from '../../styles/sharedStyles';
import { spacing, colors, radius, fontSize, fontWeight } from '../../styles/theme';
import { getProfile, saveProfile, } from '../../services/databaseService';
import { validateOwnerName } from '../../utils/validation';
import { logout } from '../../services/authService';
import { getCloudErrorMessage, } from '../../utils/errorMessages';
import { View, Text, TextInput, Button, KeyboardAvoidingView, ScrollView, StyleSheet, Alert, Pressable } from 'react-native';
import Feather from '@expo/vector-icons/Feather';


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
                contentContainerStyle={[sharedStyles.content, styles.content]}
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
                    disabled={loading || saving || isCloudBusy}
                    color={colors.primary}
                />

                <View style={styles.profileFeedback}>
                    <Text
                        accessibilityLiveRegion="polite"
                        style={
                            error
                                ? sharedStyles.error
                                : sharedStyles.success
                        }
                    >
                        {error || message || ''}
                    </Text>
                </View>

                <View style={styles.accountSection}>
                    <View style={styles.accountHeader}>
                        <Text style={[
                            sharedStyles.title,
                            styles.accountTitle,
                        ]}>
                            Cloud backup
                        </Text>

                        {isCloudConfigured &&
                            !authLoading &&
                            isAuthenticated && (
                                <Pressable
                                    onPress={confirmLogout}
                                    disabled={isCloudBusy || saving}
                                    accessibilityRole="button"
                                    accessibilityLabel="Sign out"
                                    accessibilityState={{
                                        disabled: isCloudBusy || saving,
                                    }}
                                    style={({ pressed }) => [
                                        styles.signOutButton,
                                        pressed && styles.signOutPressed,
                                        (isCloudBusy || saving) &&
                                        styles.signOutDisabled,
                                    ]}
                                >
                                    <Feather
                                        name="log-out"
                                        size={16}
                                        color={colors.danger}
                                    />

                                    <Text style={styles.signOutText}>
                                        {cloudOperation === 'logout'
                                            ? 'Signing out...'
                                            : 'Sign out'}
                                    </Text>
                                </Pressable>
                            )}
                    </View>

                    <Text style={sharedStyles.description}>
                        Back up and restore your profile and trusted contacts.
                        An account is optional.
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
                                    color={colors.primary}
                                    title="Sign in"
                                    onPress={() => navigation.navigate('Login')}
                                />

                                <Button
                                    color={colors.primary}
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
                                color={colors.primary}
                            />

                            <Button
                                title={
                                    cloudOperation === 'backup'
                                        ? 'Backing up...'
                                        : 'Back up to cloud'
                                }
                                onPress={confirmBackup}
                                disabled={isCloudBusy || saving}
                                color={colors.primary}
                            />

                            <Button
                                title={
                                    cloudOperation === 'restore'
                                        ? 'Restoring...'
                                        : 'Restore from cloud'
                                }
                                onPress={confirmRestore}
                                disabled={isCloudBusy || saving}
                                color={colors.primary}
                            />
                        </>
                    )}

                    <View style={styles.cloudFeedback}>
                        <Text
                            accessibilityLiveRegion="polite"
                            style={
                                cloudError
                                    ? sharedStyles.error
                                    : sharedStyles.success
                            }
                        >
                            {cloudError || cloudMessage || ''}
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    content: {
        gap: spacing.md,
    },

    profileFeedback: {
        minHeight: 24,
    },

    accountSection: {
        paddingTop: spacing.lg,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        gap: spacing.md,
    },

    accountHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
    },

    accountTitle: {
        flex: 1,
    },

    signOutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        minHeight: 48,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderWidth: 1,
        borderColor: colors.danger,
        borderRadius: radius.medium,
    },

    signOutText: {
        color: colors.danger,
        fontSize: fontSize.small,
        fontWeight: fontWeight.medium,
    },

    signOutPressed: {
        backgroundColor: colors.surface,
    },

    signOutDisabled: {
        opacity: 0.4,
    },

    cloudFeedback: {
        minHeight: 48,
    },
});
