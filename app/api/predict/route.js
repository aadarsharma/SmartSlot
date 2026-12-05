import connectDB from '@/lib/dbConnect';
import { availability } from '@/lib/capacity';
import { predictMinutes } from '@/lib/deliveryModel';
import { isBookableDate, SLOT_HOURS, todayInIndia } from '@/lib/timeSlots';
import { NextResponse } from 'next/server';

const fail = (error, status) => NextResponse.json({ error }, { status });

const within = (value, min, max) => typeof value === 'number' && value >= min && value <= max;

// Predicts delivery time and lists the windows still open on a date. Reserves nothing.
export async function POST(request) {
    const data = (await request.json().catch(() => null)) || {};
    const pickup = { lat: data.Pickup_lat, lng: data.Pickup_long };
    const delivery = { lat: data.Delivery_lat, lng: data.Delivery_long };
    const validPoint = (p) => within(p.lat, -90, 90) && within(p.lng, -180, 180);

    if (!validPoint(pickup) || !validPoint(delivery) || !within(data.Agent_Rating, 0, 6) || !within(data.traffic_numeric, 0, 10)) {
        return fail('Agent_Rating, traffic_numeric and both sets of coordinates are required numbers', 400);
    }
    const date = data.Date ?? todayInIndia();
    if (!isBookableDate(date)) return fail('Date must be within the next 30 days, as YYYY-MM-DD', 400);

    const minutes = predictMinutes({
        rating: data.Agent_Rating,
        pickup,
        delivery,
        traffic: data.traffic_numeric,
        windy: String(data.Weather).trim().toLowerCase() === 'windy',
        vehicle: data.Vehicle,
        area: data.Area,
    });

    try {
        await connectDB();
        // As in the original service, each full two hours of travel rules out one early window.
        const blocked = Math.max(Math.floor(minutes / 120), 0);
        const slots = (await availability(date))
            .filter(({ remaining }, index) => remaining > 0 && index >= blocked)
            .map(({ slot }) => ({ slot, hours: SLOT_HOURS[slot] }));
        return NextResponse.json({ prediction: [minutes], date, slots });
    } catch (error) {
        console.error('Error predicting delivery time:', error);
        return fail('Prediction failed', 500);
    }
}
