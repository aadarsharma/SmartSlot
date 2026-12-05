// Tracking numbers remembered by this browser (the app has no user accounts).
const KEY = 'smartslot:trackingNumbers';

export function getSavedBookings() {
    try {
        const value = JSON.parse(window.localStorage.getItem(KEY));
        return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [];
    } catch {
        return [];
    }
}

function store(ids) {
    try {
        window.localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
        // Storage can be unavailable (for example in private browsing).
    }
}

export function saveBooking(trackingNumber) {
    store([trackingNumber, ...getSavedBookings().filter((id) => id !== trackingNumber)]);
}

export function removeBooking(trackingNumber) {
    store(getSavedBookings().filter((id) => id !== trackingNumber));
}
