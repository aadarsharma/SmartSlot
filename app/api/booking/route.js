import connectDB from '@/lib/dbConnect';
import Booking from '@/models/Booking';
import Tracking from '@/models/Tracking';
import { requireApiKey } from '@/lib/requireApiKey';
import { DELIVERY_SLOTS } from '@/lib/timeSlots';
import { notifyBooked } from '@/lib/notify';
import { randomUUID } from 'crypto';
import { NextResponse } from 'next/server';

// New booking creation
export async function POST(req) {
    try {
        const body = await req.json().catch(() => null);
        if (!body || !DELIVERY_SLOTS.includes(body.deliveryTime)) {
            return NextResponse.json({ error: 'Invalid booking details' }, { status: 400 });
        }

        if (body.recipientEmail != null && typeof body.recipientEmail !== 'string') {
            return NextResponse.json({ error: 'Invalid booking details' }, { status: 400 });
        }
        // The field is optional; leave it out entirely when blank.
        body.recipientEmail = body.recipientEmail?.trim() || undefined;

        await connectDB();

        const booking = new Booking(body);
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

        const emailSent = await notifyBooked(booking, tracking).catch((error) => {
            console.error('Error preparing booking email:', error.message);
            return false;
        });

        return NextResponse.json(
            { message: 'Booking created successfully', booking, tracking, emailSent },
            { status: 201 }
        );
    } catch (error) {
        if (error.name === 'ValidationError') {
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
