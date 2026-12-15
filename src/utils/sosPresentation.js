import { SOS_STATES } from '../constants/sosStates';
import { SOS_HOLD_DURATION } from '../constants/appConfig';
import { colors } from '../styles/theme';

const HOLD_DESCRIPTION = `Hold for ${SOS_HOLD_DURATION / 1000} seconds`;


function getReadinessPresentation(readiness) {
    if (readiness.isPreparing) {
        return {
            title: 'SOS',
            subtitle: 'Preparing...',
            backgroundColor: colors.sosPreparing,
            disabled: true,
        };
    }

    if (!readiness.canActivateSOS) {
        return {
            title: 'SOS',
            subtitle: 'Unavailable',
            backgroundColor: colors.disabled,
            disabled: true,
        };
    }

    const description =
        readiness.transmissionMode === 'manual'
            ? 'Manual SMS · ' + HOLD_DESCRIPTION
            : HOLD_DESCRIPTION;

    if (readiness.locationState !== 'fresh') {
        return {
            title: 'SOS',
            subtitle:
                readiness.locationState === 'outdated'
                    ? 'Last known location'
                    : 'Without location',
            description,
            backgroundColor: colors.disabled,
            textColor: colors.sosReady,
            disabled: false,
        };
    }

    return {
        title: 'SOS',
        subtitle: description,
        backgroundColor: colors.sosReady,
        disabled: false,
    };
}

export function getSOSPresentation(readiness, operation) {
    const { state, countdown, result } = operation;

    switch (state) {
        case SOS_STATES.ACTIVATING:
            return {
                title: String(Math.max(1, countdown)),
                subtitle: 'Keep holding',
                backgroundColor: colors.sosReady,
                disabled: false,
            };

        case SOS_STATES.SENDING:
            return {
                title: 'SOS',
                subtitle: 'Sending...',
                backgroundColor: colors.sosSending,
                disabled: true,
            };

        case SOS_STATES.COMPLETE:
            return {
                title: `${result.sent}/${result.total}`,
                subtitle: 'SMS sent',
                backgroundColor: colors.sosSuccess,
                disabled: true,
            };

        case SOS_STATES.PARTIAL:
            return {
                title: `${result.sent}/${result.total}`,
                subtitle: 'SMS sent',
                backgroundColor: colors.sosSending,
                disabled: true,
            };

        case SOS_STATES.FAILED:
            return {
                title: 'Failed',
                subtitle: 'No SMS sent',
                backgroundColor: colors.sosFailed,
                disabled: true,
            };

        case SOS_STATES.UNCONFIRMED:
            return {
                title: 'SOS',
                subtitle: result?.manual
                    ? 'Manual SMS'
                    : 'Sending unconfirmed',
                description: result?.manual
                    ? 'Transmission not verified'
                    : undefined,
                backgroundColor: colors.sosSending,
                disabled: true,
            };

        default:
            return getReadinessPresentation(readiness);
    }
}

