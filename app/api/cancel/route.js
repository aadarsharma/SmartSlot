import connectDB from '@/lib/dbConnect';
import Booking from '@/models/Booking';
import Tracking from '@/models/Tracking';
import { releaseSlot } from '@/lib/capacity';
import { LOCKED_STATUSES } from '@/lib/status';
import { NextResponse } from 'next/server';

const fail = (error, status) => NextResponse.json({ error }, { status });

// Like rescheduling, knowing the tracking number is what authorizes this.
export async function POST(request) {
    const { trackingNumber } = (await request.json().catch(() => null)) || {};
    if (typeof trackingNumber !== 'string') return fail('A tracking number is required', 400);

    try {
        await connectDB();
        // The status condition makes check-and-cancel a single atomic step.
        const cancelled = await Tracking.findOneAndUpdate(
            { trackingNumber, status: { $nin: LOCKED_STATUSES } },
            {
                status: 'Cancelled',
                $push: { updates: { location: 'Online', description: 'Booking cancelled.' } },
            },
        );
        if (cancelled) {
            const booking = await Booking.findById(cancelled.bookingId);
            if (booking) await releaseSlot(booking.deliveryDate, booking.deliveryTime);
            return NextResponse.json({ success: true });
        }

        return (await Tracking.exists({ trackingNumber }))
            ? fail('This booking can no longer be cancelled', 409)
            : fail('Tracking number not found', 404);
    } catch (error) {
        console.error('Error cancelling booking:', error);
        return fail('Failed to process the request', 500);
    }
}
