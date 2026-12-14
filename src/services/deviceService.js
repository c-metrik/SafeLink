import { PermissionsAndroid } from 'react-native';

import SafelinkSms from '../../modules/safelink-sms/src/SafelinkSmsModule';

export async function isSmsSupported() {
    return await SafelinkSms.isSmsSupported();
}

export async function isAirplaneModeEnabled() {
    return await SafelinkSms.isAirplaneModeEnabled();
}

export async function getCellularStatus() {
    return await SafelinkSms.getCellularStatus();
}

export async function hasSmsPermission() {
    return await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.SEND_SMS
    );
}

export async function hasPhoneStatePermission() {
    return await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE
    );
}

export async function requestSmsPermission() {
    return await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.SEND_SMS
    );
}

export async function requestPhoneStatePermission() {
    return await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE
    );
}


export async function getDeviceStatus() {
    const [
        smsSupported,
        airplaneModeEnabled,
        cellularStatus,
        smsPermissionGranted,
        phoneStatePermissionGranted,
    ] = await Promise.all([
        isSmsSupported(),
        isAirplaneModeEnabled(),
        getCellularStatus(),
        hasSmsPermission(),
        hasPhoneStatePermission(),
    ]);

    return {
        smsSupported,
        airplaneModeEnabled,
        cellularStatus,
        smsPermissionGranted,
        phoneStatePermissionGranted,
    };
}