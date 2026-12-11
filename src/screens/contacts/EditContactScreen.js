import { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    KeyboardAvoidingView,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import ContactForm from '../../components/ContactForm';

import {
    getContactById,
    updateContact,
} from '../../services/databaseService';

import { sharedStyles } from '../../styles/sharedStyles';

import {
    colors,
    spacing,
    radius,
    fontSize,
    fontWeight,
} from '../../styles/theme';

export default function EditContactScreen({ route, navigation }) {
    const { contactId } = route.params;

    const [contact, setContact] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function loadContact() {
            try {
                const data = await getContactById(contactId);

                if (!data) {
                    setError('Contact not found.');
                    return;
                }

                setContact(data);
            } catch (error) {
                console.error('Failed to load contact:', error);
                setError('Unable to load contact.');
            } finally {
                setLoading(false);
            }
        }

        loadContact();
    }, [contactId]);

    async function handleSaveContact({ name, phone }) {
        if (saving) return;

        setSaving(true);
        setError(null);

        try {
            await updateContact(contactId, name, phone);
            navigation.goBack();
        } catch (error) {

            if (error.message.includes('UNIQUE constraint failed')) {
                setError('This phone number is already registered.');
            } else {
                console.error('Failed to update contact:', error);
                setError('Unable to update contact.');
            }
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <View style={[
                sharedStyles.container,
                sharedStyles.centered,
            ]}>
                <ActivityIndicator color={colors.primary} />
            </View>
        );
    }

    if (!contact) {
        return (
            <View style={[
                sharedStyles.container,
                sharedStyles.centered,
            ]}>
                <Text style={sharedStyles.error}>{error}</Text>
            </View>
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
                <View style={styles.contactHeader}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {contact.name.charAt(0).toUpperCase()}
                        </Text>
                    </View>

                    <Text style={sharedStyles.title}>
                        {contact.name}
                    </Text>

                    <Text style={sharedStyles.description}>
                        Trusted contact
                    </Text>
                </View>

                {error && (
                    <Text style={sharedStyles.error}>{error}</Text>
                )}

                <ContactForm
                    initialName={contact.name}
                    initialPhone={contact.phone}
                    onSubmit={handleSaveContact}
                    submitLabel="Save changes"
                    saving={saving}
                />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    contactHeader: {
        alignItems: 'center',
        gap: spacing.sm,
        marginBottom: spacing.lg,
    },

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