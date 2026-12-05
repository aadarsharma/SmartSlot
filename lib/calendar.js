// Downloads the pickup as a calendar event. `date` is an ISO date, `timeSlot` looks like "10:00-12:00".
export function downloadPickupEvent({ date, timeSlot, trackingNumber }) {
    const day = new Date(date).toISOString().slice(0, 10).replace(/-/g, '');
    const [start, end] = timeSlot.split('-').map((t) => `${t.replace(':', '')}00`);
    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
    const lines = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SmartSlot//EN', 'BEGIN:VEVENT',
        `UID:${trackingNumber}@smartslot`, `DTSTAMP:${stamp}`,
        `DTSTART:${day}T${start}`, `DTEND:${day}T${end}`,
        'SUMMARY:SmartSlot parcel pickup',
        `DESCRIPTION:${window.location.origin}/tracking/${trackingNumber}`,
        'END:VEVENT', 'END:VCALENDAR',
    ];
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    const anchor = Object.assign(document.createElement('a'), { href: url, download: 'smartslot-pickup.ics' });
    anchor.click();
    URL.revokeObjectURL(url);
}
