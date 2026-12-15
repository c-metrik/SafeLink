import * as Location from 'expo-location';
import { LOCATION_MAX_AGE, LOCATION_UPDATE_INTERVAL, LOCATION_MAX_ACCURACY, } from '../constants/appConfig';
import { openLocationSettings } from './deviceService';


export async function resolveActivationLocation(location) {
        if (!location) {
            return null;
        }

        try {
            const permission = await getLocationPermission();

            return permission.granted ? location : null;
        } catch {
            return null;
        }
    }

export async function getLocationPermission() {
    return await Location.getForegroundPermissionsAsync();
}

export async function requestLocationPermission() {
    return await Location.requestForegroundPermissionsAsync();
}

export async function isLocationEnabled() {
    return await Location.hasServicesEnabledAsync();
}

export async function getLocationStatus() {
    const [permission, enabled] = await Promise.all([
        getLocationPermission(),
        isLocationEnabled(),
    ]);

    return {
        permissionGranted: permission.granted,
        canAskAgain: permission.canAskAgain,
        enabled,
    };
}

export function isValidLocation(location) {
    if (!location?.coords) {
        return false;
    }

    const {
        latitude,
        longitude,
        accuracy,
    } = location.coords;

    return (
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 &&
        latitude <= 90 &&
        longitude >= -180 &&
        longitude <= 180 &&
        Number.isFinite(accuracy) &&
        accuracy >= 0 &&
        accuracy <= LOCATION_MAX_ACCURACY &&
        Number.isFinite(location.timestamp) &&
        location.timestamp > 0 &&
        location.timestamp <= Date.now() &&
        location.mocked !== true
    );
}

export function isFreshLocation(location) {
    return (
        isValidLocation(location) &&
        Date.now() - location.timestamp <= LOCATION_MAX_AGE
    );
}

export async function watchLocation(onLocation, onError) {
    return await Location.watchPositionAsync(
        {
            accuracy: Location.Accuracy.High,
            timeInterval: LOCATION_UPDATE_INTERVAL,
            distanceInterval: 0,
        },
        onLocation,
        onError
    );
}

export async function enableLocationServices() {
    try {
        await Location.enableNetworkProviderAsync();
    } catch {
        if (!(await isLocationEnabled())) {
            await openLocationSettings();
        }
    }
}