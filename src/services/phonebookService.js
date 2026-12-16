import * as Contacts from 'expo-contacts';
import { normalizePhoneNumber } from '../utils/validation';


export async function requestContactsPermission() {
    const permission = await Contacts.getPermissionsAsync();

    if (permission.granted || !permission.canAskAgain) {
        return permission;
    }

    return await Contacts.requestPermissionsAsync();
}

export async function pickDeviceContact() {
    const contact = await Contacts.Contact.presentPicker();

    if (!contact) {
        return null;
    }

    const [name, phones] = await Promise.all([
        contact.getFullName(),
        contact.getPhones(),
    ]);

    return {
        name,
        phones: removeDuplicatePhones(phones),
    };
}

function removeDuplicatePhones(phones) {
    const uniquePhones = new Map();

    for (const phone of phones) {
        const number = normalizePhoneNumber(phone.number || '');

        if (!number || uniquePhones.has(number)) {
            continue;
        }

        uniquePhones.set(number, {
            number,
            label: phone.label || 'Phone',
        });
    }

    return Array.from(uniquePhones.values());
}
