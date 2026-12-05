import nodemailer from 'nodemailer';
import Booking from '@/models/Booking';

// Booking is open to anyone, so these caps stop it being used to send spam.
const MAX_PER_RECIPIENT_PER_DAY = 3;
const MAX_BOOKING_EMAILS_PER_DAY = 50;
const MAX_RESCHEDULE_EMAILS_PER_DAY = 5;

const dayAgo = () => new Date(Date.now() - 24 * 60 * 60 * 1000);

// Messages use only fixed text, the tracking link and a known delivery window.
// Never add free text from the booking form.
async function send(to, subject, lines, trackingNumber) {
    const { EMAIL, PASSWORD, BASE_URL } = process.env;
    if (!EMAIL || !PASSWORD || !BASE_URL) return false;

    const link = `${BASE_URL.replace(/\/+$/, '')}/tracking/${trackingNumber}`;
    try {
        const transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: { user: EMAIL, pass: PASSWORD },
            connectionTimeout: 5000,
            greetingTimeout: 5000,
            socketTimeout: 8000,
        });
        await transporter.sendMail({
            from: { name: 'SmartSlot', address: EMAIL },
            to,
            subject,
            text: [...lines, '', `Track or reschedule: ${link}`, '', "If you weren't expecting this email, you can ignore it."].join('\n'),
        });
        return true;
    } catch (error) {
        // A failed email must never fail the booking itself.
        console.error('Error sending email:', error.message);
        return false;
    }
}

export async function notifyBooked(booking, tracking) {
    if (!booking.recipientEmail) return false;

    const since = { createdAt: { $gte: dayAgo() } };
    const [toRecipient, total] = await Promise.all([
        Booking.countDocuments({ ...since, recipientEmail: booking.recipientEmail }),
        Booking.countDocuments({ ...since, recipientEmail: { $exists: true } }),
    ]);
    if (toRecipient > MAX_PER_RECIPIENT_PER_DAY || total > MAX_BOOKING_EMAILS_PER_DAY) return false;

    return send(
        booking.recipientEmail,
        'A parcel is booked for you',
        ['A parcel has been booked for delivery to you.', `Delivery: ${booking.deliveryDate}, ${booking.deliveryTime}`],
        tracking.trackingNumber,
    );
}

export async function notifyRescheduled(booking, tracking, newDeliveryTime) {
    if (!booking.recipientEmail) return false;

    const recent = tracking.updates.filter((u) => u.location === 'Online' && u.timestamp >= dayAgo());
    if (recent.length > MAX_RESCHEDULE_EMAILS_PER_DAY) return false;

    return send(
        booking.recipientEmail,
        'Your delivery window changed',
        [`Your parcel's delivery window is now ${newDeliveryTime}.`],
        tracking.trackingNumber,
    );
}
