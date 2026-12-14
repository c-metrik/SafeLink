import {
    View,
    Text,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../../context/AuthContext';
import { useCloudBackup } from '../../hooks/useCloudBackup';
import { MAX_CONTACTS } from '../../constants/appConfig';
import { sharedStyles } from '../../styles/sharedStyles';
import { colors, spacing, radius } from '../../styles/theme';

export default function CloudBackupScreen() {
    const insets = useSafeAreaInsets();
    const { user } = useAuth();

    const {
        snapshot,
        loading,
        refreshing,
        error,
        refresh,
    } = useCloudBackup();

    if (loading) {
        return (
            <View style={sharedStyles.centered}>
                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />

                <Text style={sharedStyles.description}>
                    Retrieving cloud backup...
                </Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={sharedStyles.container}
            contentContainerStyle={[
                sharedStyles.content,
                {
                    paddingBottom: spacing.xl + insets.bottom,
                },
            ]}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={refresh}
                    colors={[colors.primary]}
                />
            }
        >
            <Text style={sharedStyles.title}>
                Cloud backup
            </Text>

            <Text style={sharedStyles.description}>
                {user?.email}
            </Text>

            {error && (
                <Text style={sharedStyles.error}>
                    {error}
                </Text>
            )}

            {!snapshot && !error && (
                <Text style={sharedStyles.description}>
                    No cloud backup found.
                </Text>
            )}

            {snapshot && (
                <>
                    <Text style={sharedStyles.label}>
                        Saved owner profile
                    </Text>

                    <View style={styles.card}>
                        <Text style={sharedStyles.label}>
                            {snapshot.profile.name}
                        </Text>
                    </View>

                    <View style={styles.sectionHeader}>
                        <Text style={sharedStyles.label}>
                            Saved contacts
                        </Text>

                        <Text style={sharedStyles.description}>
                            {snapshot.contacts.length} / {MAX_CONTACTS}
                        </Text>
                    </View>

                    {snapshot.contacts.length === 0 && (
                        <Text style={sharedStyles.description}>
                            No contacts in this backup.
                        </Text>
                    )}

                    {snapshot.contacts.map(contact => (
                        <View
                            key={contact.id}
                            style={styles.card}
                        >
                            <Text style={sharedStyles.label}>
                                {contact.name}
                            </Text>

                            <Text style={sharedStyles.description}>
                                {contact.phone}
                            </Text>
                        </View>
                    ))}
                </>
            )}

            <Text style={styles.hint}>
                Pull down to refresh
            </Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.medium,
        padding: spacing.md,
        gap: spacing.xs,
    },

    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    hint: {
        color: colors.textSecondary,
        textAlign: 'center',
        marginTop: spacing.md,
    },
});