import { PermissionsAndroid } from 'react-native';
import { requestSmsPermission, requestPhoneStatePermission, openAppSettings, } from './deviceService';
import { getLocationPermission, requestLocationPermission, } from './locationService';


async function resolveAndroidPermission(requestPermission) {
    const result = await requestPermission();

    if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        await openAppSettings();
    }

    return result === PermissionsAndroid.RESULTS.GRANTED;
}

export async function resolveSmsPermission() {
    return await resolveAndroidPermission(
        requestSmsPermission
    );
}

export async function resolvePhoneStatePermission() {
    return await resolveAndroidPermission(
        requestPhoneStatePermission
    );
}

export async function resolveLocationPermission() {
    const permission = await getLocationPermission();

    if (permission.granted) {
        return true;
    }

    if (!permission.canAskAgain) {
        await openAppSettings();
        return false;
    }

    const result = await requestLocationPermission();

    return result.granted;
}
