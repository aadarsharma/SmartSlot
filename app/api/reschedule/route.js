import connectDB from '@/lib/dbConnect';
import Booking from '@/models/Booking';
import Tracking from '@/models/Tracking';
import { isOpenWindow, releaseSlot, reserveSlot } from '@/lib/capacity';
import { LOCKED_STATUSES } from '@/lib/status';
import { notifyRescheduled } from '@/lib/notify';
import { NextResponse } from 'next/server';

const fail = (error, status) => NextResponse.json({ error }, { status });

// Knowing the (random) tracking number is what authorizes a slot change.
export async function POST(request) {
    const body = await request.json().catch(() => null);
    const { trackingNumber, newDeliveryDate, newDeliveryTime } = body || {};

    if (typeof trackingNumber !== 'string' || !isOpenWindow(newDeliveryDate, newDeliveryTime)) {
        return fail('A tracking number and an open delivery window are required', 400);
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

        if (booking.pickupDateTime.date.toISOString().slice(0, 10) > newDeliveryDate) {
            return fail('Delivery cannot be before pickup', 400);
        }

        const { deliveryDate: oldDate, deliveryTime: oldTime } = booking;
        if (oldDate !== newDeliveryDate || oldTime !== newDeliveryTime) {
            if (!(await reserveSlot(newDeliveryDate, newDeliveryTime))) {
                return fail('That delivery window is full. Please pick another.', 409);
            }
            // Only apply if nobody else moved this booking in the meantime.
            const moved = await Booking.updateOne(
                { _id: booking._id, deliveryTime: oldTime, deliveryDate: oldDate ?? null },
                { deliveryDate: newDeliveryDate, deliveryTime: newDeliveryTime },
            );
            if (!moved.modifiedCount) {
                await releaseSlot(newDeliveryDate, newDeliveryTime);
                return fail('This booking just changed. Please try again.', 409);
            }
            await releaseSlot(oldDate, oldTime);
            tracking.updates.push({
                location: 'Online',
                description: `Delivery moved to ${newDeliveryDate}, ${newDeliveryTime}.`,
            });
            await tracking.save();
            await notifyRescheduled(booking, tracking, `${newDeliveryDate}, ${newDeliveryTime}`);
        }

        return NextResponse.json({ success: true, trackingNumber, newDeliveryDate, newDeliveryTime });
    } catch (error) {
        console.error('Error rescheduling delivery:', error);
        return fail('Failed to process the request', 500);
    }
}
