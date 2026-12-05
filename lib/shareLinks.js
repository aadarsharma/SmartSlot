// Opens the user's own SMS or email app with a pre-filled message.
export function shareBooking(channel, trackingNumber) {
    const path = trackingNumber ? `/tracking/${encodeURIComponent(trackingNumber)}` : '/booking';
    const intro = trackingNumber
        ? 'Track my parcel or change its delivery slot:'
        : 'Book a parcel and choose a delivery slot:';
    const text = encodeURIComponent(`${intro} ${window.location.origin}${path}`);

    window.location.href = channel === 'sms'
        ? `sms:?&body=${text}`
        : `mailto:?subject=${encodeURIComponent('SmartSlot delivery')}&body=${text}`;
}
