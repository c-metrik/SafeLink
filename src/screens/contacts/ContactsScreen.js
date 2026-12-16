import { useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, Button, Alert, } from 'react-native';
import { getContacts, deleteContact, } from '../../services/databaseService';
import IconButton from '../../components/IconButton';
import { useFocusEffect } from '@react-navigation/native';
import AddContactModal from '../../components/AddContactModal';
import { MAX_CONTACTS } from '../../constants/appConfig';
import { sharedStyles } from '../../styles/sharedStyles';
import { colors, spacing, radius, fontSize, fontWeight, } from '../../styles/theme';


export default function ContactsScreen({ navigation }) {
    const [addModalVisible, setAddModalVisible] = useState(false);
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const loadContacts = useCallback(async () => {
        try {
            setError(null);

            const data = await getContacts();
            setContacts(data);
        } catch (error) {
            console.error('Failed to load contacts:', error);
            setError('Unable to load trusted contacts.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadContacts();
        }, [loadContacts])
    );

    function handleRefresh() {
        setRefreshing(true);
        loadContacts();
    }

    if (loading) {
        return (
            <View style={[
                sharedStyles.container,
                sharedStyles.centered
            ]}>
                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />
            </View>
        );
    }

    function handleDeleteContact(contact) {
        Alert.alert(
            'Delete contact',
            `Remove ${contact.name} from your trusted contacts?`,
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteContact(contact.id);
                            await loadContacts();
                        } catch (error) {
                            console.error('Failed to delete contact:', error);

                            Alert.alert(
                                'Error',
                                'Unable to delete contact.'
                            );
                        }
                    },
                },
            ]
        );
    }

    function handleContactSelected(contact) {
        setAddModalVisible(false);

        navigation.navigate('ImportContact', {
            name: contact.name,
            phones: contact.phones,
        });
    }

    return (
        <View style={sharedStyles.container}>
            <FlatList
                data={contacts}
                keyExtractor={(item) => item.id}
                contentContainerStyle={sharedStyles.content}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                ListHeaderComponent={
                    <View style={styles.header}>
                        <Text style={sharedStyles.title}>
                            Trusted contacts
                        </Text>

                        <Text style={sharedStyles.description}>
                            Recipients of your emergency SMS.
                        </Text>

                        <Text style={styles.counter}>
                            {contacts.length} of {MAX_CONTACTS} contacts configured
                        </Text>

                        {error && (
                            <Text style={sharedStyles.error}>
                                {error}
                            </Text>
                        )}
                    </View>
                }
                ListEmptyComponent={
                    !error ? (
                        <Text style={sharedStyles.description}>
                            No trusted contacts added yet.
                        </Text>
                    ) : null
                }
                ListFooterComponent={
                    <View style={styles.footer}>
                        <Button
                            title="Add contact"
                            color={colors.primary}
                            onPress={() => setAddModalVisible(true)}
                            disabled={contacts.length >= MAX_CONTACTS || !!error}
                        />

                        {contacts.length >= MAX_CONTACTS && (
                            <Text style={sharedStyles.description}>
                                Maximum number of contacts reached.
                            </Text>
                        )}
                    </View>
                }
                renderItem={({ item }) => (
                    <View style={styles.contactCard}>
                        <View style={styles.contactInfo}>
                            <Text style={styles.contactName}>
                                {item.name}
                            </Text>

                            <Text style={sharedStyles.description}>
                                {item.phone}
                            </Text>
                        </View>

                        <IconButton
                            name="edit-2"
                            accessibilityLabel={`Edit ${item.name}`}
                            onPress={() => navigation.navigate('EditContact', {
                                contactId: item.id,
                            })}
                        />

                        <IconButton
                            name="trash-2"
                            color={colors.danger}
                            accessibilityLabel={`Delete ${item.name}`}
                            onPress={() => handleDeleteContact(item)}
                        />
                    </View>
                )}
            />
            <AddContactModal
                visible={addModalVisible}
                onClose={() => setAddModalVisible(false)}
                onContactAdded={loadContacts}
                onContactSelected={handleContactSelected}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        gap: spacing.sm,
    },

    counter: {
        fontSize: fontSize.small,
        color: colors.textSecondary,
    },

    contactCard: {
        padding: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.large,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    contactInfo: {
        flex: 1,
        gap: spacing.xs,
    },

    contactName: {
        fontSize: fontSize.body,
        fontWeight: fontWeight.semibold,
        color: colors.text,
    },
    footer: {
        gap: spacing.sm,
        marginTop: spacing.md,
    },
});
