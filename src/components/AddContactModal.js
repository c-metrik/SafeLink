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
} from 'react-native';

import ContactForm from './ContactForm';
import { addContact } from '../services/databaseService';
import { generateId } from '../utils/idGenerator';
import { sharedStyles } from '../styles/sharedStyles';
import { colors, spacing, radius } from '../styles/theme';

export default function AddContactModal({
    visible,
    onClose,
    onContactAdded,
}) {
    const insets = useSafeAreaInsets();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    function handleClose() {
        if (saving) return;

        setError(null);
        onClose();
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

    formContent: {
        padding: spacing.xl,
        gap: spacing.lg,
    },
});