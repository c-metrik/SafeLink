import DeviceSection from '../DeviceSection';
import StatusRow from '../StatusRow';
import { MAX_CONTACTS } from '../../constants/appConfig';
import { validateOwnerName } from '../../utils/validation';

export default function ConfigurationSection({
    profile,
    contacts,
    isPreparing,
    error,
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
            </DeviceSection>
        </>
    );
}