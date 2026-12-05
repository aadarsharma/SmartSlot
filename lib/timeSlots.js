// Start and end hour of each delivery window.
export const SLOT_HOURS = {
    'Morning (10 AM - 12 PM)': [10, 12],
    'Afternoon (12 PM - 2 PM)': [12, 14],
    'Evening (2 PM - 4 PM)': [14, 16],
    'Evening (4 PM - 6 PM)': [16, 18],
};

export const DELIVERY_SLOTS = Object.keys(SLOT_HOURS);

// How far ahead a delivery can be scheduled.
export const MAX_DAYS_AHEAD = 30;

// Deliveries run on Indian time, whatever the server or visitor uses.
const inIndia = (date) => new Date(date.getTime() + 5.5 * 60 * 60 * 1000).toISOString();

export const todayInIndia = (now = new Date()) => inIndia(now).slice(0, 10);

export const lastBookableDate = (now = new Date()) =>
    todayInIndia(new Date(now.getTime() + MAX_DAYS_AHEAD * 24 * 60 * 60 * 1000));

export function isBookableDate(date, now = new Date()) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return false;
    return date >= todayInIndia(now) && date <= lastBookableDate(now);
}

// A window on today's date closes once it has started.
export function hasStarted(date, slot, now = new Date()) {
    return date === todayInIndia(now) && Number(inIndia(now).slice(11, 13)) >= SLOT_HOURS[slot][0];
}
