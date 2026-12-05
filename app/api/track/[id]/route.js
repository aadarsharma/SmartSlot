import connectDB from '@/lib/dbConnect';
import Tracking from '@/models/Tracking';
import '@/models/Booking'; // registers the model used by populate()
import { NextResponse } from 'next/server';

// Only what the tracking pages display. Phone numbers are deliberately left out.
const PUBLIC_BOOKING_FIELDS =
    'senderName recipientName pickupLocation deliveryLocation pickupDateTime deliveryAddress recipientPincode parcelWeight deliveryTime deliveryDate dropPreference deliveryNote';

export async function GET(req, { params }) {
    try {
        await connectDB();

        const trackingData = await Tracking.findOne({ trackingNumber: params.id })
            .populate('bookingId', PUBLIC_BOOKING_FIELDS);

        if (!trackingData || !trackingData.bookingId) {
            return NextResponse.json({ message: 'Tracking number not found' }, { status: 404 });
        }

        return NextResponse.json(trackingData, { status: 200 });
    } catch (error) {
        console.error('Error fetching tracking data:', error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
