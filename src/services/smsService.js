import * as SMS from 'expo-sms';
import SafelinkSms from '../../modules/safelink-sms/src/SafelinkSmsModule';

export async function isSmsComposerAvailable() {
    return await SMS.isAvailableAsync();
}

export async function sendEmergencySms(contacts, message) {
    const results = await Promise.allSettled(
        contacts.map(async contact =>
            SafelinkSms.sendSMS(contact.phone, message)
        )
    );

    const recipients = results.map((result, index) => {
        let status = 'unknown';

        if (result.status === 'fulfilled') {
            if (
                result.value === 'sent' ||
                result.value === 'failed'
            ) {
                status = result.value;
            }
        }

        return {
            contactId: contacts[index].id,
            status,
        };
    });

    return {
        total: recipients.length,
        sent: recipients.filter(r => r.status === 'sent').length,
        failed: recipients.filter(r => r.status === 'failed').length,
        unknown: recipients.filter(r => r.status === 'unknown').length,
        recipients,
    };
}

export async function openSmsComposer(contacts, message) {
    const phoneNumbers = contacts.map(contact => contact.phone);

    return await SMS.sendSMSAsync(phoneNumbers, message);
}