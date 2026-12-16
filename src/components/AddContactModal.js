import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
    Modal,
    View,
    Text,
    Button,
    ScrollView,
    KeyboardAvoidingView,
    StyleSheet,
    Alert,
} from 'react-native';

import { requestContactsPermission, pickDeviceContact, } from '../services/phonebookService';
import ContactForm from './ContactForm';
import { addContact } from '../services/databaseService';
import { generateId } from '../utils/idGenerator';
import { sharedStyles } from '../styles/sharedStyles';
import { colors, spacing, radius } from '../styles/theme';

export default function AddContactModal({
    visible,
    onClose,
    onContactAdded,
    onContactSelected,
}) {
    const insets = useSafeAreaInsets();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    function handleClose() {
        if (saving) return;

        setError(null);
        onClose();
    }

    async function handleImportContact() {
        try {
            const permission = await requestContactsPermission();

            if (!permission.granted) {
                Alert.alert(
                    'Permission required',
                    'Allow contacts access to import from your phonebook.'
                );
                return;
            }

            const contact = await pickDeviceContact();

            if (!contact) {
                return;
            }

            onContactSelected({
                name: contact.name || '',
                phones: contact.phones.map((phone) => ({
                    label: phone.label || 'Phone',
                    number: phone.number || '',
                })),
            });
        } catch (error) {
            console.error('Failed to import contact:', error);
            setError('Unable to access phonebook.');
        }
    }

    async function handleAddContact({ name, phone }) {
        if (saving) return;

        setSaving(true);
        setError(null);

        try {
            const id = generateId();

            await addContact(id, name, phone);
        } catch (error) {

            if (error.message.includes('UNIQUE constraint failed')) {
                setError('This phone number is already registered.');
            } else {
                console.error('Failed to add contact:', error);
                setError('Unable to add contact.');
            }

            return;
        } finally {
            setSaving(false);
        }

        onContactAdded();
        onClose();
    }

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                style={styles.overlay}
                behavior="height"
            >
                <View style={[styles.modalContent, { paddingBottom: insets.bottom }]}>
                    <ScrollView
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={styles.formContent}
                    >
                        <Text style={sharedStyles.title}>
                            Add contact
                        </Text>

                        <Button
                            title="Import from phonebook"
                            color={colors.primary}
                            onPress={handleImportContact}
                            disabled={saving}
                        />

                        <Text style={styles.separator}>
                            or enter manually
                        </Text>

                        {error && (
                            <Text style={sharedStyles.error}>
                                {error}
                            </Text>
                        )}

                        {visible && (
                            <ContactForm
                                onSubmit={handleAddContact}
                                submitLabel="Add contact"
                                saving={saving}
                            />
                        )}

                        <Button
                            title="Cancel"
                            color={colors.textSecondary}
                            onPress={handleClose}
                            disabled={saving}
                        />
                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },

    modalContent: {
        backgroundColor: colors.background,
        borderTopLeftRadius: radius.large,
        borderTopRightRadius: radius.large,
        maxHeight: '90%',
    },

    separator: {
        textAlign: 'center',
        color: colors.textSecondary,
    },

    formContent: {
        padding: spacing.xl,
        gap: spacing.lg,
    },
});
