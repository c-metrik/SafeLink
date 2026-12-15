import { View, Text, ScrollView, RefreshControl, ActivityIndicator, StyleSheet, } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useCloudBackup } from '../../hooks/useCloudBackup';
import { MAX_CONTACTS } from '../../constants/appConfig';
import { sharedStyles } from '../../styles/sharedStyles';
import { colors, spacing, radius, fontSize, fontWeight, } from '../../styles/theme';


export default function CloudBackupScreen() {
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const { snapshot, loading, refreshing, error, refresh, } = useCloudBackup();

    
    if (loading) {
        return (
            <View style={sharedStyles.centered}>
                <ActivityIndicator
                    size="large"
                    color={colors.accent}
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
                    colors={[colors.accent]}
                    progressBackgroundColor={colors.surface}
                />
            }
        >
            <View style={styles.accountHeader}>
                <View style={styles.cloudIcon}>
                    <Feather
                        name="cloud"
                        size={32}
                        color={colors.accent}
                    />
                </View>

                <View style={styles.accountDetails}>
                    <Text style={sharedStyles.title}>
                        Cloud backup
                    </Text>

                    <Text style={sharedStyles.description}>
                        {user?.email}
                    </Text>
                </View>
            </View>

            {error && (
                <View style={styles.card}>
                    <Feather
                        name="alert-circle"
                        size={24}
                        color={colors.danger}
                    />

                    <Text style={sharedStyles.error}>
                        {error}
                    </Text>
                </View>
            )}

            {!snapshot && !error && (
                <View style={styles.emptyState}>
                    <Feather
                        name="cloud-off"
                        size={48}
                        color={colors.textSecondary}
                    />

                    <Text style={sharedStyles.label}>
                        No cloud backup found
                    </Text>

                    <Text style={styles.emptyDescription}>
                        Create a backup from your Profile screen.
                    </Text>
                </View>
            )}

            {snapshot && (
                <>
                    <View style={styles.sectionHeader}>
                        <Feather
                            name="user"
                            size={22}
                            color={colors.accent}
                        />

                        <Text style={styles.sectionTitle}>
                            Saved owner profile
                        </Text>
                    </View>

                    <View style={styles.card}>
                        <Text style={sharedStyles.description}>
                            Owner name
                        </Text>

                        <Text style={styles.ownerName}>
                            {snapshot.profile.name}
                        </Text>
                    </View>

                    <View style={styles.sectionHeader}>
                        <Feather
                            name="users"
                            size={22}
                            color={colors.accent}
                        />

                        <Text style={styles.sectionTitle}>
                            Saved contacts
                        </Text>

                        <Text style={sharedStyles.description}>
                            {snapshot.contacts.length} / {MAX_CONTACTS}
                        </Text>
                    </View>

                    {snapshot.contacts.length === 0 ? (
                        <View style={styles.card}>
                            <Text style={sharedStyles.description}>
                                No contacts in this backup.
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.contactList}>
                            {snapshot.contacts.map((contact, index) => (
                                <View
                                    key={contact.id}
                                    style={[
                                        styles.contactRow,
                                        index > 0 && styles.contactDivider,
                                    ]}
                                >
                                    <View style={styles.avatar}>
                                        <Text style={styles.avatarText}>
                                            {contact.name
                                                .trim()
                                                .charAt(0)
                                                .toUpperCase() || '?'}
                                        </Text>
                                    </View>

                                    <View style={styles.contactDetails}>
                                        <Text style={sharedStyles.label}>
                                            {contact.name}
                                        </Text>

                                        <Text style={sharedStyles.description}>
                                            {contact.phone}
                                        </Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}
                </>
            )}

            <View style={styles.hint}>
                <Feather
                    name="refresh-cw"
                    size={14}
                    color={colors.textSecondary}
                />

                <Text style={styles.hintText}>
                    Pull down to refresh
                </Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    accountHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.lg,
    },

    cloudIcon: {
        width: 64,
        height: 64,
        borderRadius: radius.large,
        backgroundColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },

    accountDetails: {
        flex: 1,
        gap: spacing.xs,
    },

    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.medium,
        padding: spacing.lg,
        gap: spacing.sm,
    },

    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    sectionTitle: {
        flex: 1,
        color: colors.text,
        fontSize: fontSize.body,
        fontWeight: fontWeight.semibold,
    },

    ownerName: {
        color: colors.text,
        fontSize: fontSize.subtitle,
        fontWeight: fontWeight.medium,
    },

    contactList: {
        backgroundColor: colors.surface,
        borderRadius: radius.medium,
        paddingHorizontal: spacing.lg,
    },

    contactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.lg,
        gap: spacing.md,
    },

    contactDivider: {
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },

    contactDetails: {
        flex: 1,
        gap: spacing.xs,
    },

    avatar: {
        width: 44,
        height: 44,
        borderRadius: radius.full,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },

    avatarText: {
        color: colors.textInverse,
        fontSize: fontSize.subtitle,
        fontWeight: fontWeight.medium,
    },

    emptyState: {
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderRadius: radius.large,
        padding: spacing.xxl,
        gap: spacing.md,
    },

    emptyDescription: {
        color: colors.textSecondary,
        fontSize: fontSize.body,
        textAlign: 'center',
    },

    hint: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: spacing.sm,
        marginTop: spacing.md,
    },

    hintText: {
        color: colors.textSecondary,
        fontSize: fontSize.small,
    },
});