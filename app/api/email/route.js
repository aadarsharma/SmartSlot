import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { requireApiKey } from '@/lib/requireApiKey';

const fail = (message, status) => NextResponse.json({ success: false, message }, { status });

export async function POST(req) {
    const denied = requireApiKey(req);
    if (denied) return denied;

    const body = await req.json().catch(() => null);
    const { phoneNumber, carrierGateway, message } = body || {};

    const allowedGateways = (process.env.SMS_GATEWAY_DOMAINS || '')
        .split(',')
        .map((domain) => domain.trim().toLowerCase())
        .filter(Boolean);

    if (
        !/^\d{8,15}$/.test(String(phoneNumber)) ||
        !allowedGateways.includes(String(carrierGateway).toLowerCase()) ||
        typeof message !== 'string' ||
        !message
    ) {
        return fail('Missing or invalid parameters', 400);
    }

    if (!process.env.EMAIL || !process.env.PASSWORD) {
        return fail('Email is not configured', 503);
    }

    try {
        const transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: { user: process.env.EMAIL, pass: process.env.PASSWORD },
        });

        await transporter.sendMail({
            from: process.env.EMAIL,
            to: `${phoneNumber}@${carrierGateway}`,
            subject: '',
            text: message,
        });

        return NextResponse.json({ success: true, message: 'SMS sent successfully!' });
    } catch (error) {
        console.error('Error sending email-to-SMS:', error);
        return fail('Failed to send SMS', 502);
    }
}
