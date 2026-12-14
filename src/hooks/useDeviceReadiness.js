import { useState, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { getDeviceStatus } from '../services/deviceService';

import {
    getLocationStatus,
    isValidLocation,
    watchLocation,
} from '../services/locationService';

import {
    getProfile,
    getContacts,
} from '../services/databaseService';

import {
    isSmsComposerAvailable,
} from '../services/smsService';

import {
    DEVICE_CHECK_INTERVAL,
    LOCATION_UPDATE_INTERVAL,
    LOCATION_TIMEOUT,
    LOCATION_MAX_AGE,
} from '../constants/appConfig';

import { getLocationAge } from '../utils/locationAge';


export function useDeviceReadiness(isMonitoringEnabled) {

    const [appState, setAppState] = useState(AppState.currentState);
    const [deviceStatus, setDeviceStatus] = useState(null);
    const [locationStatus, setLocationStatus] = useState(null);
    const [locationError, setLocationError] = useState(null);
    const [location, setLocation] = useState(null);
    const [locationAge, setLocationAge] = useState(null);
    const [profile, setProfile] = useState(null);
    const [contacts, setContacts] = useState([]);
    const [composerAvailable, setComposerAvailable] = useState(false);
    const [deviceError, setDeviceError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [locationTimedOut, setLocationTimedOut] = useState(false);
    const [locationWatcherError, setLocationWatcherError] = useState(null);
    const [error, setError] = useState(null);
    const locationSubscription = useRef(null);
    const [locationRetryCount, setLocationRetryCount] = useState(0);
    const isActive = isMonitoringEnabled && appState === 'active';
    const canMonitorLocation = isActive && locationStatus?.permissionGranted === true && locationStatus?.enabled === true;

    useEffect(() => {
        const subscription = AppState.addEventListener(
            'change',
            setAppState
        );

        return () => {
            subscription.remove();
        };
    }, []);

    useEffect(() => {
        if (!isActive) {
            return;
        }

        let cancelled = false;

        async function loadConfiguration() {
            setLoading(true);
            setError(null);

            try {
                const [savedProfile, savedContacts] =
                    await Promise.all([
                        getProfile(),
                        getContacts(),
                    ]);

                if (!cancelled) {
                    setProfile(savedProfile);
                    setContacts(savedContacts);
                }
            } catch {
                if (!cancelled) {
                    setProfile(null);
                    setContacts([]);
                    setError(
                        'Unable to load emergency configuration.'
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadConfiguration();

        return () => {
            cancelled = true;
        };
    }, [isActive]);

    useEffect(() => {
        if (!isActive) {
            return;
        }

        let cancelled = false;
        let checking = false;

        async function checkDevice() {
            if (cancelled || checking) {
                return;
            }

            checking = true;

            try {
                const [status, composer] = await Promise.all([
                    getDeviceStatus(),
                    isSmsComposerAvailable(),
                ]);

                if (!cancelled) {
                    setDeviceStatus(status);
                    setComposerAvailable(composer);
                    setDeviceError(null);
                }
            } catch {
                if (!cancelled) {
                    setDeviceStatus(null);
                    setComposerAvailable(false);
                    setDeviceError(
                        'Unable to determine device status.'
                    );
                }
            } finally {
                checking = false;
            }
        }

        checkDevice();

        const interval = setInterval(
            checkDevice,
            DEVICE_CHECK_INTERVAL
        );

        return () => {
            cancelled = true;
            clearInterval(interval);
        };
    }, [isActive]);

    useEffect(() => {
        if (!isActive) {
            return;
        }

        let cancelled = false;
        let checking = false;

        async function checkLocationStatus() {
            if (cancelled || checking) {
                return;
            }

            checking = true;

            try {
                const status = await getLocationStatus();

                if (!cancelled) {
                    setLocationStatus(status);
                    setLocationError(null);

                    if (!status.permissionGranted) {
                        setLocation(null);
                        setLocationAge(null);
                    }
                }
            } catch {
                if (!cancelled) {
                    setLocationStatus(null);
                    setLocationError(
                        'Unable to determine location status.'
                    );
                }
            } finally {
                checking = false;
            }
        }

        checkLocationStatus();

        const interval = setInterval(
            checkLocationStatus,
            DEVICE_CHECK_INTERVAL
        );

        return () => {
            cancelled = true;
            clearInterval(interval);
        };
    }, [isActive]);


    useEffect(() => {
        if (!canMonitorLocation) {
            return;
        }

        let cancelled = false;

        async function startLocationWatcher() {
            try {
                const subscription = await watchLocation(
                    newLocation => {
                        if (cancelled || !isValidLocation(newLocation)) {
                            return;
                        }

                        setLocation(previousLocation => {
                            if (
                                previousLocation &&
                                newLocation.timestamp <= previousLocation.timestamp
                            ) {
                                return previousLocation;
                            }

                            return newLocation;
                        });

                        setLocationWatcherError(null);
                    },
                    () => {
                        if (!cancelled) {
                            setLocationWatcherError(
                                'Unable to update location.'
                            );
                        }
                    }
                );

                if (cancelled) {
                    subscription.remove();
                    return;
                }

                locationSubscription.current = subscription;
            } catch (error) {
                if (!cancelled) {
                    setLocationWatcherError(
                        'Unable to start location monitoring.'
                    );
                }
            }
        }

        startLocationWatcher();

        return () => {
            cancelled = true;

            locationSubscription.current?.remove();
            locationSubscription.current = null;
        };
    }, [canMonitorLocation], locationRetryCount);

    useEffect(() => {
        if (!canMonitorLocation || !locationWatcherError) {
            return;
        }

        const timeout = setTimeout(() => {
            setLocationWatcherError(null);
            setLocationRetryCount(count => count + 1);
        }, LOCATION_UPDATE_INTERVAL);

        return () => {
            clearTimeout(timeout);
        };
    }, [canMonitorLocation, locationWatcherError]);

    useEffect(() => {
        if (!canMonitorLocation || location) {
            setLocationTimedOut(false);
            return;
        }

        setLocationTimedOut(false);

        const timeout = setTimeout(() => {
            setLocationTimedOut(true);
        }, LOCATION_TIMEOUT);

        return () => {
            clearTimeout(timeout);
        };
    }, [canMonitorLocation, location]);


    useEffect(() => {
        if (!location) {
            setLocationAge(null);
            return;
        }

        function updateLocationAge() {
            setLocationAge(getLocationAge(location));
        }

        updateLocationAge();

        if (!isActive) {
            return;
        }

        const interval = setInterval(
            updateLocationAge,
            LOCATION_UPDATE_INTERVAL
        );

        return () => {
            clearInterval(interval);
        };
    }, [isActive, location]);

    useEffect(() => {
        if (!isActive) {
            setLoading(true);
            setDeviceStatus(null);
            setLocationStatus(null);
            setComposerAvailable(false);
            setLocationWatcherError(null);
        }
    }, [isActive]);

    const isLocationFresh =
        location !== null &&
        locationAge !== null &&
        locationAge <= LOCATION_MAX_AGE;

    const transmissionMode =
        deviceStatus?.smsSupported &&
            deviceStatus?.smsPermissionGranted
            ? 'automatic'
            : composerAvailable
                ? 'manual'
                : 'unavailable';

    const isCellularAvailable =
        deviceStatus !== null &&
        !deviceStatus.airplaneModeEnabled &&
        (
            deviceStatus.cellularStatus === 'available' ||
            deviceStatus.cellularStatus === 'unknown'
        );

    const usableLocation =
        locationStatus?.permissionGranted === true
            ? location
            : null;

    const locationState =
        usableLocation
            ? isLocationFresh
                ? 'fresh'
                : 'outdated'
            : canMonitorLocation && !locationTimedOut
                ? 'preparing'
                : 'unavailable';

    const isPreparing =
        loading ||
        (deviceStatus === null && !deviceError) ||
        (locationStatus === null && !locationError) ||
        locationState === 'preparing';

    const blockingReasons = [];

    if (error) {
        blockingReasons.push(error);
    } else if (!loading && contacts.length === 0) {
        blockingReasons.push('No trusted contacts configured.');
    }

    if (deviceError) {
        blockingReasons.push(deviceError);
    }

    if (deviceStatus) {
        if (deviceStatus.airplaneModeEnabled) {
            blockingReasons.push('Airplane mode is enabled.');
        } else if (!isCellularAvailable) {
            blockingReasons.push('Cellular service unavailable.');
        }

        if (!deviceStatus.smsSupported) {
            blockingReasons.push('SMS is not supported.');
        } else if (transmissionMode === 'unavailable') {
            blockingReasons.push('SMS transmission unavailable.');
        }
    }

    const canActivateSOS =
        isActive &&
        !isPreparing &&
        blockingReasons.length === 0 &&
        isCellularAvailable &&
        transmissionMode !== 'unavailable' &&
        contacts.length > 0;

    return {
        isActive,
        isPreparing,
        canActivateSOS,
        blockingReasons,
        transmissionMode,

        deviceStatus,
        isCellularAvailable,
        composerAvailable,

        locationStatus,
        location: usableLocation,
        locationAge: usableLocation ? locationAge : null,
        locationState,
        isLocationFresh: !!usableLocation && isLocationFresh,

        profile,
        contacts,

        error,
        deviceError,
        locationError,
        locationWatcherError,
    };
}