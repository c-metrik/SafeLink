import DeviceSection from '../DeviceSection';
import StatusRow from '../StatusRow';
import ResolutionButton from './ResolutionButton';
import { openAirplaneModeSettings, openNetworkSettings, } from '../../services/deviceService';
import { resolvePhoneStatePermission, } from '../../services/permissionService';


export default function CellularSection({
    deviceStatus,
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
        if (deviceStatus.airplaneModeEnabled) {
            value = 'Disabled';
            status = 'danger';
            description = 'Airplane mode is enabled.';
        } else {
            switch (deviceStatus.cellularStatus) {
                case 'available':
                    value = 'Available';
                    status = 'success';
                    description = 'Airplane mode disabled.';
                    break;

                case 'unavailable':
                    value = 'Unavailable';
                    status = 'danger';
                    description = 'No cellular service.';
                    break;

                case 'emergency_only':
                    value = 'Emergency only';
                    status = 'danger';
                    description = 'Normal SMS service unavailable.';
                    break;

                case 'disabled':
                    value = 'Disabled';
                    status = 'danger';
                    description = 'Cellular radio is disabled.';
                    break;

                default:
                    value = 'Unknown';
                    status = 'warning';
                    description =
                        'Cellular availability could not be verified.';
            }
        }
    }

    return (
        <DeviceSection>
            <StatusRow
                icon="bar-chart"
                label="Cellular connection"
                value={value}
                status={status}
                description={description}
            />
            {deviceStatus?.airplaneModeEnabled && (
                <ResolutionButton
                    title="Airplane mode settings"
                    onAction={openAirplaneModeSettings}
                />
            )}

            {deviceStatus &&
                !deviceStatus.airplaneModeEnabled &&
                ['unavailable', 'emergency_only', 'disabled'].includes(
                    deviceStatus.cellularStatus
                ) && (
                    <ResolutionButton
                        title="Network settings"
                        onAction={openNetworkSettings}
                    />
                )
            }

            {deviceStatus &&
                !deviceStatus.phoneStatePermissionGranted && (
                    <ResolutionButton
                        title="Allow cellular status checks"
                        onAction={resolvePhoneStatePermission}
                    />
                )
            }
        </DeviceSection>
    );
}
