import connectDB from '@/lib/dbConnect';
import { availability } from '@/lib/capacity';
import { isBookableDate } from '@/lib/timeSlots';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Places left in each delivery window on a date.
export async function GET(request) {
    const date = request.nextUrl.searchParams.get('date');
    if (!isBookableDate(date)) {
        return NextResponse.json({ error: 'Choose a date within the next 30 days' }, { status: 400 });
    }
    try {
        await connectDB();
        return NextResponse.json(await availability(date));
    } catch (error) {
        console.error('Error reading availability:', error);
        return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
    }
}
