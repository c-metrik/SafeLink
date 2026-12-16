import DeviceSection from '../DeviceSection';
import StatusRow from '../StatusRow';
import { MAX_CONTACTS } from '../../constants/appConfig';
import { validateOwnerName } from '../../utils/validation';
import ResolutionButton from './ResolutionButton';


export default function ConfigurationSection({
    profile,
    contacts,
    isPreparing,
    error,
    onConfigureContacts,
    onConfigureProfile,
}) {
    const hasContacts = contacts.length > 0;

    const hasOwnerProfile =
        !!profile?.name &&
        !validateOwnerName(profile.name);

    return (
        <>
            <DeviceSection>
                <StatusRow
                    icon="users"
                    label="Trusted contacts"
                    value={
                        error
                            ? 'Unknown'
                            : `${contacts.length} / ${MAX_CONTACTS}`
                    }
                    status={
                        error || isPreparing
                            ? 'neutral'
                            : hasContacts
                                ? 'success'
                                : 'danger'
                    }
                    description={
                        error
                            ? error
                            : !hasContacts && !isPreparing
                                ? 'Add at least one trusted contact.'
                                : undefined
                    }
                />
                {!error && !isPreparing && !hasContacts && (
                    <ResolutionButton
                        title="Configure contacts"
                        onAction={onConfigureContacts}
                    />
                )}
            </DeviceSection>

            <DeviceSection>
                <StatusRow
                    icon="user"
                    label="Owner profile"
                    value={
                        error
                            ? 'Unknown'
                            : hasOwnerProfile
                                ? 'Configured'
                                : 'Not configured'
                    }
                    status={
                        error || isPreparing
                            ? 'neutral'
                            : hasOwnerProfile
                                ? 'success'
                                : 'warning'
                    }
                    description={
                        !error && !hasOwnerProfile && !isPreparing
                            ? 'A generic emergency message will be used.'
                            : undefined
                    }
                />
                {!error && !isPreparing && !hasOwnerProfile && (
                    <ResolutionButton
                        title="Configure profile"
                        onAction={onConfigureProfile}
                    />
                )}
            </DeviceSection>
        </>
    );
}
