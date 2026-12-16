import DeviceSection from '../DeviceSection';
import StatusRow from '../StatusRow';
import ResolutionButton from './ResolutionButton';
import { resolveSmsPermission, } from '../../services/permissionService';


export default function SmsSection({
    deviceStatus,
    transmissionMode,
    deviceError,
}) {
    let value = 'Checking...';
    let status = 'neutral';
    let description;

    if (deviceError) {
        value = 'Unknown';
        status = 'warning';
        description = deviceError;
    } else if (deviceStatus) {
        if (!deviceStatus.smsSupported) {
            value = 'Unsupported';
            status = 'danger';
            description = 'This device does not support SMS.';
        } else {
            switch (transmissionMode) {
                case 'automatic':
                    value = 'Automatic';
                    status = 'success';
                    description = 'SMS permission granted.';
                    break;

                case 'manual':
                    value = 'Manual';
                    status = 'warning';
                    description =
                        'You must send the emergency message manually.';
                    break;

                default:
                    value = 'Unavailable';
                    status = 'danger';
                    description =
                        'No available SMS transmission method.';
            }
        }
    }

    return (
        <DeviceSection>
            <StatusRow
                icon="message-circle"
                label="SMS transmission"
                value={value}
                status={status}
                description={description}
            />
            {deviceStatus?.smsSupported &&
                !deviceStatus.smsPermissionGranted && (
                    <ResolutionButton
                        title="Allow automatic SMS"
                        onAction={resolveSmsPermission}
                    />
                )
            }
        </DeviceSection>
    );
}
