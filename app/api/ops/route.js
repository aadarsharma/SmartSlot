import connectDB from '@/lib/dbConnect';
import Booking from '@/models/Booking';
import Tracking from '@/models/Tracking';
import { releaseSlot } from '@/lib/capacity';
import { requireApiKey } from '@/lib/requireApiKey';
import { STATUS_LABELS } from '@/lib/status';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const fail = (error, status) => NextResponse.json({ error }, { status });

// Latest parcels for the operations dashboard.
export async function GET(request) {
    const denied = requireApiKey(request);
    if (denied) return denied;

    try {
        await connectDB();
        const parcels = await Tracking.find()
            .sort({ createdAt: -1 })
            .limit(500)
            .populate({
                path: 'bookingId',
                model: Booking,
                select: 'recipientName recipientPhone recipientPincode deliveryAddress pickupLocation deliveryLocation deliveryDate deliveryTime dropPreference deliveryNote pickupDateTime',
            });
        return NextResponse.json(parcels.filter((parcel) => parcel.bookingId));
    } catch (error) {
        console.error('Error listing parcels:', error);
        return fail('Something went wrong', 500);
    }
}

// Moves a parcel to a new status.
export async function PATCH(request) {
    const denied = requireApiKey(request);
    if (denied) return denied;

    const { trackingNumber, status, location } = (await request.json().catch(() => null)) || {};
    if (typeof trackingNumber !== 'string' || !Object.hasOwn(STATUS_LABELS, status)) {
        return fail('A tracking number and a valid status are required', 400);
    }

    try {
        await connectDB();
        // A cancelled booking has given up its place, so it stays cancelled.
        const updated = await Tracking.findOneAndUpdate(
            { trackingNumber, status: { $ne: 'Cancelled' } },
            {
                status,
                $push: {
                    updates: {
                        location: (typeof location === 'string' && location.trim().slice(0, 100)) || 'Operations',
                        description: `Status changed to ${STATUS_LABELS[status]}.`,
                    },
                },
            },
        );
        if (!updated) {
            return (await Tracking.exists({ trackingNumber }))
                ? fail('This booking is cancelled and cannot be reopened', 409)
                : fail('Tracking number not found', 404);
        }
        if (status === 'Cancelled') {
            const booking = await Booking.findById(updated.bookingId);
            if (booking) await releaseSlot(booking.deliveryDate, booking.deliveryTime);
        }
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating status:', error);
        return fail('Something went wrong', 500);
    }
}
