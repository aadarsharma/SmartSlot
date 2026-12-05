import connectDB from '@/lib/dbConnect';
import Booking from '@/models/Booking';
import Tracking from '@/models/Tracking';
import { DELIVERY_SLOTS } from '@/lib/timeSlots';
import { LOCKED_STATUSES } from '@/lib/status';
import { notifyRescheduled } from '@/lib/notify';
import { NextResponse } from 'next/server';

const fail = (error, status) => NextResponse.json({ error }, { status });

// Knowing the (random) tracking number is what authorizes a slot change.
export async function POST(request) {
    const body = await request.json().catch(() => null);
    const { trackingNumber, newDeliveryTime } = body || {};

    if (typeof trackingNumber !== 'string' || !DELIVERY_SLOTS.includes(newDeliveryTime)) {
        return fail('A tracking number and a valid time slot are required', 400);
    }

    try {
        await connectDB();

        const tracking = await Tracking.findOne({ trackingNumber });
        if (!tracking) return fail('Tracking number not found', 404);
        if (LOCKED_STATUSES.includes(tracking.status)) {
            return fail('The delivery slot can no longer be changed', 409);
        }

        const booking = await Booking.findById(tracking.bookingId);
        if (!booking) return fail('Booking not found', 404);

        const previous = booking.deliveryTime;
        if (previous !== newDeliveryTime) {
            await Booking.updateOne({ _id: booking._id }, { deliveryTime: newDeliveryTime });
            tracking.updates.push({
                location: 'Online',
                description: `Delivery slot changed from ${previous} to ${newDeliveryTime}.`,
            });
            await tracking.save();
            await notifyRescheduled(booking, tracking, newDeliveryTime);
        }

        return NextResponse.json({ success: true, trackingNumber, newDeliveryTime });
    } catch (error) {
        console.error('Error rescheduling delivery:', error);
        return fail('Failed to process the request', 500);
    }
}
