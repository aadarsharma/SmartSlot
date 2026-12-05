import { SLOT_HOURS } from '@/lib/timeSlots';

// Downloads the delivery window as a calendar event.
export function downloadDeliveryEvent({ date, slot, trackingNumber }) {
    // Windows are in Indian time (UTC+5:30); calendars want UTC.
    const utc = (hour) => new Date(`${date}T${String(hour).padStart(2, '0')}:00:00+05:30`)
        .toISOString().replace(/[-:]|\.\d{3}/g, '');
    const [start, end] = SLOT_HOURS[slot];
    const lines = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SmartSlot//EN', 'BEGIN:VEVENT',
        `UID:${trackingNumber}@smartslot`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
        `DTSTART:${utc(start)}`, `DTEND:${utc(end)}`,
        'SUMMARY:SmartSlot parcel delivery',
        `DESCRIPTION:${window.location.origin}/tracking/${trackingNumber}`,
        'END:VEVENT', 'END:VCALENDAR',
    ];
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    Object.assign(document.createElement('a'), { href: url, download: 'smartslot-delivery.ics' }).click();
    URL.revokeObjectURL(url);
}
