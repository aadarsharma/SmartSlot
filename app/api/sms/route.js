import { NextResponse } from 'next/server';
import twilio from 'twilio';
import { requireApiKey } from '@/lib/requireApiKey';

const asWhatsApp = (number) => (number.startsWith('whatsapp:') ? number : `whatsapp:${number}`);

export async function POST(request) {
    const denied = requireApiKey(request);
    if (denied) return denied;

    const body = await request.json().catch(() => null);
    const { recipientPhoneNumber, parcelUpdateLink, deliveryDate } = body || {};

    if (
        typeof recipientPhoneNumber !== 'string' ||
        !/^(whatsapp:)?\+\d{8,15}$/.test(recipientPhoneNumber) ||
        !parcelUpdateLink ||
        !deliveryDate
    ) {
        return NextResponse.json({ error: 'Missing or invalid parameters' }, { status: 400 });
    }

    const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER } = process.env;
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
        return NextResponse.json({ error: 'Messaging is not configured' }, { status: 503 });
    }

    try {
        const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
        const message = await client.messages.create({
            from: asWhatsApp(TWILIO_PHONE_NUMBER),
            to: asWhatsApp(recipientPhoneNumber),
            body: `Your parcel is on its way! Expected delivery: ${deliveryDate}. You can change the details at the following link: ${parcelUpdateLink}`,
        });
        return NextResponse.json({ message: 'Message sent successfully', sid: message.sid });
    } catch (error) {
        console.error('Error sending WhatsApp message:', error);
        return NextResponse.json({ error: 'Failed to send message' }, { status: 502 });
    }
}
