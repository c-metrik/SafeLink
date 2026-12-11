import { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    KeyboardAvoidingView,
    Pressable,
    StyleSheet,
} from 'react-native';

import ContactForm from '../../components/ContactForm';
import { addContact } from '../../services/databaseService';
import { generateId } from '../../utils/idGenerator';
import { sharedStyles } from '../../styles/sharedStyles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ContactAvatar from '../../components/ContactAvatar';

import {
    colors,
    spacing,
    radius,
} from '../../styles/theme';

export default function ImportContactScreen({ route, navigation }) {
    const { name, phones } = route.params;
    const insets = useSafeAreaInsets();
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    const selectedPhone = phones[selectedIndex]?.number || '';

    async function handleImportContact({ name, phone }) {
        if (saving) return;

        setSaving(true);
        setError(null);

        try {
            await addContact(generateId(), name, phone);
            navigation.goBack();
        } catch (error) {
            if (error.message.includes('UNIQUE constraint failed')) {
                setError('This phone number is already registered.');
            } else {
                console.error('Failed to import contact:', error);
                setError('Unable to import contact.');
            }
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
                contentContainerStyle={[sharedStyles.content,{paddingBottom: spacing.xl + insets.bottom,},]}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.contactHeader}>
                    <ContactAvatar name={name} />

                    <Text style={sharedStyles.title}>
                        {name || 'Unnamed contact'}
                    </Text>

                    <Text style={sharedStyles.description}>
                        Phonebook contact
                    </Text>
                </View>

                {phones.length > 1 && (
                    <View style={styles.phoneSelector}>
                        <Text style={sharedStyles.label}>
                            Select phone number
                        </Text>

                        {phones.map((phone, index) => (
                            <Pressable
                                key={index}
                                disabled={saving}
                                accessibilityRole="radio"
                                accessibilityState={{
                                    checked: selectedIndex === index,
                                    disabled: saving,
                                }}
                                onPress={() => setSelectedIndex(index)}
                                style={styles.phoneOption}
                            >
                                <View style={[
                                    styles.radio,
                                    selectedIndex === index && styles.radioSelected,
                                ]}>
                                    {selectedIndex === index && (
                                        <View style={styles.radioDot} />
                                    )}
                                </View>

                                <View style={styles.phoneInfo}>
                                    <Text style={sharedStyles.label}>
                                        {phone.label || 'Phone'}
                                    </Text>

                                    <Text style={sharedStyles.description}>
                                        {phone.number}
                                    </Text>
                                </View>
                            </Pressable>
                        ))}
                    </View>
                )}

                {phones.length === 0 && (
                    <Text style={sharedStyles.description}>
                        This contact has no phone number. Enter one manually.
                    </Text>
                )}

                {error && (
                    <Text style={sharedStyles.error}>{error}</Text>
                )}

                <ContactForm
                    initialName={name || ''}
                    initialPhone={selectedPhone}
                    onSubmit={handleImportContact}
                    submitLabel="Add contact"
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

    phoneSelector: {
        gap: spacing.sm,
    },

    phoneOption: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.medium,
    },

    phoneInfo: {
        flex: 1,
        gap: spacing.xs,
    },

    radio: {
        width: 24,
        height: 24,
        borderRadius: radius.full,
        borderWidth: 2,
        borderColor: colors.border,
        justifyContent: 'center',
        alignItems: 'center',
    },

    radioSelected: {
        borderColor: colors.primary,
    },

    radioDot: {
        width: 12,
        height: 12,
        borderRadius: radius.full,
        backgroundColor: colors.primary,
    },
});