import { createHash, timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';

const digest = (value) => createHash('sha256').update(value).digest();

// Returns an error response if the request may not proceed, otherwise null.
export function requireApiKey(request) {
    const expected = process.env.INTERNAL_API_KEY;
    if (!expected) {
        return NextResponse.json({ error: 'INTERNAL_API_KEY is not configured' }, { status: 503 });
    }
    const provided = request.headers.get('x-api-key') || '';
    if (!timingSafeEqual(digest(provided), digest(expected))) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return null;
}
