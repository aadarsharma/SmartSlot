import connectDB from '@/lib/dbConnect';
import Booking from '@/models/Booking';
import Tracking from '@/models/Tracking';
import { DROP_OPTIONS, MAX_NOTE_LENGTH } from '@/lib/preferences';
import { FINISHED_STATUSES } from '@/lib/status';
import { NextResponse } from 'next/server';

const fail = (error, status) => NextResponse.json({ error }, { status });

// Knowing the tracking number is what authorizes this, as with rescheduling.
export async function POST(request) {
    const { trackingNumber, dropPreference, note = '' } = (await request.json().catch(() => null)) || {};
    if (
        typeof trackingNumber !== 'string' ||
        !Object.hasOwn(DROP_OPTIONS, dropPreference) ||
        typeof note !== 'string' ||
        note.length > MAX_NOTE_LENGTH
    ) {
        return fail('Check the delivery instructions and try again', 400);
    }

    try {
        await connectDB();
        const tracking = await Tracking.findOne({ trackingNumber });
        if (!tracking) return fail('Tracking number not found', 404);
        if (FINISHED_STATUSES.includes(tracking.status)) return fail('This parcel can no longer be changed', 409);

        await Booking.updateOne({ _id: tracking.bookingId }, { dropPreference, deliveryNote: note.trim() });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error saving instructions:', error);
        return fail('Failed to process the request', 500);
    }
}
