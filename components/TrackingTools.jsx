"use client";

import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { downloadDeliveryEvent } from "@/lib/calendar";
import { shareBooking } from "@/lib/shareLinks";
import { LOCKED_STATUSES } from "@/lib/status";

export default function TrackingTools({ trackingNumber, booking, status, onChanged }) {
    const [qr, setQr] = useState("");
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        QRCode.toDataURL(`${window.location.origin}/tracking/${trackingNumber}`, { margin: 1, width: 320 })
            .then(setQr, () => setQr(""));
    }, [trackingNumber]);

    const copy = () =>
        navigator.clipboard?.writeText(`${window.location.origin}/tracking/${trackingNumber}`)
            .then(() => setCopied(true), () => setError("Couldn't copy the link."));

    const cancel = async () => {
        if (!window.confirm("Cancel this booking? This can't be undone.")) return;
        setError("");
        try {
            const response = await fetch("/api/cancel", { method: "POST", body: JSON.stringify({ trackingNumber }) });
            if (!response.ok) throw new Error((await response.json()).error);
            onChanged();
        } catch (err) {
            setError(err.message || "Couldn't cancel the booking.");
        }
    };

    return (
        <section className="card">
            <h2 className="mb-3 text-lg font-semibold">Share</h2>
            {qr && (
                // A generated data URL, so next/image has nothing to optimize.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qr} alt="QR code linking to this tracking page" className="mx-auto mb-4 w-40 rounded-2xl" />
            )}
            <div className="grid grid-cols-2 gap-2">
                <button type="button" className="btn-secondary col-span-2" onClick={copy}>{copied ? "Link copied" : "Copy link"}</button>
                <button type="button" className="btn-secondary" onClick={() => shareBooking("sms", trackingNumber)}>SMS</button>
                <button type="button" className="btn-secondary" onClick={() => shareBooking("email", trackingNumber)}>Email</button>
                {booking.deliveryDate && (
                    <button type="button" className="btn-secondary col-span-2"
                        onClick={() => downloadDeliveryEvent({ date: booking.deliveryDate, slot: booking.deliveryTime, trackingNumber })}>
                        Add delivery to calendar
                    </button>
                )}
                <Link href={`/label/${trackingNumber}`} className="btn-secondary col-span-2">Shipping label</Link>
            </div>
            {!LOCKED_STATUSES.includes(status) && (
                <button type="button" className="mt-4 w-full text-sm text-red-600 underline underline-offset-4 dark:text-red-400" onClick={cancel}>
                    Cancel booking
                </button>
            )}
            {error && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </section>
    );
}
