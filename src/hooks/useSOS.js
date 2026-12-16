import { useState, useRef, useEffect } from 'react';
import { useReadiness } from '../context/DeviceReadinessContext';
import { SOS_STATES } from '../constants/sosStates';
import { SOS_HOLD_DURATION, SOS_VIBRATION_DURATION } from '../constants/appConfig';
import { AppState, Vibration } from 'react-native';
import { resolveActivationLocation, } from '../services/locationService';
import { sendEmergencySms, openSmsComposer, isSmsComposerAvailable, } from '../services/smsService';
import { formatEmergencySms } from '../utils/smsFormatter';
import { getLocationAge } from '../utils/locationAge';



function classifyTransmissionResult(result) {
    if (
        result.total > 0 &&
        result.sent === result.total
    ) {
        return SOS_STATES.COMPLETE;
    }

    if (result.sent > 0) {
        return SOS_STATES.PARTIAL;
    }

    if (result.unknown > 0) {
        return SOS_STATES.UNCONFIRMED;
    }

    return SOS_STATES.FAILED;
}

function provideSubmissionFeedback() {
    try {
        Vibration.vibrate(SOS_VIBRATION_DURATION);
    } catch (error) {
        return null;
    }
}


export function useSOS() {
    const readiness = useReadiness();
    const [state, setState] = useState(SOS_STATES.IDLE);
    const [countdown, setCountdown] = useState(Math.ceil(SOS_HOLD_DURATION / 1000));
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const holdTimeout = useRef(null);
    const countdownInterval = useRef(null);
    const holdStartedAt = useRef(null);
    const activationSnapshot = useRef(null);
    const operationInProgress = useRef(false);
    const readinessRef = useRef(readiness);

    useEffect(() => {
        readinessRef.current = readiness;
    }, [readiness]);

    useEffect(() => {
        if (holdStartedAt.current === null) {
            return;
        }

        if (!canContinueActivation()) {
            cancelActivation();
            return;
        }

        const latestLocation = readiness.location;
        const capturedLocation = activationSnapshot.current.location;

        if (
            !latestLocation ||
            !capturedLocation ||
            latestLocation.timestamp > capturedLocation.timestamp
        ) {
            activationSnapshot.current.location = latestLocation;
        }
    }, [readiness]);

    useEffect(() => {
        const subscription = AppState.addEventListener(
            'change',
            (nextState) => {
                if (nextState !== 'active') {
                    cancelActivation();

                    // Invalidate preparation that has not yet
                    // reached the transmission service.
                    activationSnapshot.current = null;
                }
            }
        );

        return () => {
            subscription.remove();
            clearHoldTimers();
            activationSnapshot.current = null;
        };
    }, []);

    function canContinueActivation() {
        const current = readinessRef.current;
        const snapshot = activationSnapshot.current;

        return (
            snapshot !== null &&
            current.canActivateSOS &&
            current.transmissionMode === snapshot.transmissionMode &&
            AppState.currentState === 'active'
        );
    }

    function clearHoldTimers() {
        clearTimeout(holdTimeout.current);
        clearInterval(countdownInterval.current);

        holdTimeout.current = null;
        countdownInterval.current = null;
        holdStartedAt.current = null;
    }

    function cancelActivation() {
        if (holdStartedAt.current === null) {
            return;
        }

        clearHoldTimers();

        activationSnapshot.current = null;
        operationInProgress.current = false;

        setCountdown(
            Math.ceil(SOS_HOLD_DURATION / 1000)
        );

        setState(SOS_STATES.IDLE);
    }

    function startActivation() {
        const currentReadiness = readinessRef.current;

        if (
            operationInProgress.current ||
            !currentReadiness.canActivateSOS ||
            AppState.currentState !== 'active'
        ) {
            return;
        }

        operationInProgress.current = true;

        setResult(null);
        setError(null);

        activationSnapshot.current = {
            profile: currentReadiness.profile,
            contacts: currentReadiness.contacts,
            location: currentReadiness.location,
            transmissionMode: currentReadiness.transmissionMode,
        };

        holdStartedAt.current = Date.now();

        setCountdown(
            Math.ceil(SOS_HOLD_DURATION / 1000)
        );

        setState(SOS_STATES.ACTIVATING);

        countdownInterval.current = setInterval(() => {
            const elapsed = Date.now() - holdStartedAt.current;

            const remaining = Math.max(
                0,
                SOS_HOLD_DURATION - elapsed
            );

            setCountdown(Math.ceil(remaining / 1000));
        }, 100);

        holdTimeout.current = setTimeout(() => {
            completeActivation();
        }, SOS_HOLD_DURATION);
    }

    async function completeActivation() {
        if (
            holdStartedAt.current === null ||
            !canContinueActivation()
        ) {
            cancelActivation();
            return;
        }

        const snapshot = activationSnapshot.current;

        clearHoldTimers();
        setState(SOS_STATES.SENDING);

        let transmissionStarted = false;

        try {
            const location = await resolveActivationLocation(
                snapshot.location
            );

            const locationAge = location
                ? getLocationAge(location)
                : null;

            const message = formatEmergencySms(
                snapshot.profile?.name,
                location,
                locationAge
            );

            if (snapshot.transmissionMode === 'manual') {
                if (!(await isSmsComposerAvailable())) {
                    throw new Error('SMS composer is unavailable.');
                }
            }

            if (
                AppState.currentState !== 'active' ||
                activationSnapshot.current !== snapshot
            ) {
                throw new Error('Activation interrupted.');
            }

            transmissionStarted = true;

            if (snapshot.transmissionMode === 'automatic') {
                const transmissionResult = await sendEmergencySms(
                    snapshot.contacts,
                    message,
                    provideSubmissionFeedback
                );

                setResult(transmissionResult);
                setState(classifyTransmissionResult(transmissionResult));
            } else {
                await openSmsComposer(snapshot.contacts, message);

                setResult({manual: true});

                setState(SOS_STATES.UNCONFIRMED);
            }
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Emergency transmission could not be completed.'
            );

            setState(
                transmissionStarted
                    ? SOS_STATES.UNCONFIRMED
                    : SOS_STATES.FAILED
            );
        } finally {
            activationSnapshot.current = null;
            operationInProgress.current = false;
        }
    }

    function resetOperation() {
        if (operationInProgress.current) {
            return;
        }

        setResult(null);
        setError(null);
        setCountdown(Math.ceil(SOS_HOLD_DURATION / 1000));
        setState(SOS_STATES.IDLE);
    }

    return {
        state,
        countdown,
        result,
        error,
        startActivation,
        cancelActivation,
        resetOperation,
    };
}