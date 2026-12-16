import { validateOwnerName } from './validation';
import { isValidLocation } from '../services/locationService';
import { LOCATION_MAX_AGE } from '../constants/appConfig';
import { formatLocationAge } from './locationAge';


function formatCoordinates(location) {
    const { latitude, longitude } = location.coords;

    return `${latitude.toFixed(5)},${longitude.toFixed(5)}`;
}

function formatEmergencyHeader(ownerName) {
    const name = typeof ownerName === 'string'
        ? ownerName.trim()
        : '';

    if (validateOwnerName(name)) {
        return 'SafeLink SOS: I need help.';
    }

    return `SafeLink SOS: ${name} needs help.`;
}

export function formatEmergencySms(ownerName, location, locationAge) {
    const header = formatEmergencyHeader(ownerName);

    if (!location) {
        return `${header}\nLocation unavailable.`;
    }

    const coordinates = formatCoordinates(location);

    const locationLabel = locationAge > LOCATION_MAX_AGE
        ? `Location (${formatLocationAge(locationAge)})`
        : 'Location';

    return [
        header,
        `${locationLabel}: ${coordinates}`,
        `https://maps.google.com/?q=${coordinates}`,
    ].join('\n');
}
