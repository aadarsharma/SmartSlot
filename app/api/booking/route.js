import connectDB from '@/lib/dbConnect';
import Booking from '@/models/Booking';
import Tracking from '@/models/Tracking';
import { requireApiKey } from '@/lib/requireApiKey';
import { isOpenWindow, releaseSlot, reserveSlot } from '@/lib/capacity';
import { notifyBooked } from '@/lib/notify';
import { randomUUID } from 'crypto';
import { NextResponse } from 'next/server';

// New booking creation
export async function POST(req) {
    let reserved = null;
    try {
        const body = await req.json().catch(() => null);
        if (!body || !isOpenWindow(body.deliveryDate, body.deliveryTime)) {
            return NextResponse.json({ error: 'Invalid booking details' }, { status: 400 });
        }

        if (body.recipientEmail != null && typeof body.recipientEmail !== 'string') {
            return NextResponse.json({ error: 'Invalid booking details' }, { status: 400 });
        }
        // The field is optional; leave it out entirely when blank.
        body.recipientEmail = body.recipientEmail?.trim() || undefined;

        await connectDB();

        const booking = new Booking(body);
        // Check the details before taking a place in the window.
        await booking.validate();
        if (booking.pickupDateTime.date.toISOString().slice(0, 10) > body.deliveryDate) {
            return NextResponse.json({ error: 'Delivery cannot be before pickup' }, { status: 400 });
        }
        if (!(await reserveSlot(body.deliveryDate, body.deliveryTime))) {
            return NextResponse.json({ error: 'That delivery window is full. Please pick another.' }, { status: 409 });
        }
        reserved = [body.deliveryDate, body.deliveryTime];
        await booking.save();

        const tracking = new Tracking({
            bookingId: booking._id,
            trackingNumber: randomUUID(),
            updates: [
                {
                    location: 'Origin Warehouse',
                    description: 'Booking confirmed and package ready for pickup.',
                },
            ],
        });
        await tracking.save();
        reserved = null;

        const emailSent = await notifyBooked(booking, tracking).catch((error) => {
            console.error('Error preparing booking email:', error.message);
            return false;
        });

        return NextResponse.json(
            { message: 'Booking created successfully', booking, tracking, emailSent },
            { status: 201 }
        );
    } catch (error) {
        if (reserved) await releaseSlot(...reserved).catch(() => {});
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        console.error('Error creating booking:', error);
        return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
    }
}

// Lists every booking, including personal details, so it requires the API key.
export async function GET(req) {
    const denied = requireApiKey(req);
    if (denied) return denied;

    try {
        await connectDB();
        const bookings = await Booking.find();
        return NextResponse.json(bookings);
    } catch (error) {
        console.error('Error listing bookings:', error);
        return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
    }
}
