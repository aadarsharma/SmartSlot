"use client";

import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { formatDate } from "@/lib/status";

export default function ShippingLabel({ params }) {
    const [label, setLabel] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        (async () => {
            const response = await fetch(`/api/track/${params.id}`, { cache: "no-store" });
            if (!response.ok) throw new Error();
            const data = await response.json();
            const qr = await QRCode.toDataURL(`${window.location.origin}/tracking/${data.trackingNumber}`, { margin: 0, width: 320 });
            setLabel({ ...data, qr });
        })().catch(() => setError("Couldn't load this label."));
    }, [params.id]);

    if (!label) return <p className="page text-center">{error || "Preparing label..."}</p>;

    const booking = label.bookingId;
    return (
        <div className="page max-w-lg">
            <div className="mb-5 flex justify-between print:hidden">
                <Link href={`/tracking/${label.trackingNumber}`} className="btn-secondary">Back</Link>
                <button type="button" className="btn-primary" onClick={() => window.print()}>Print label</button>
            </div>
            {/* Always black on white so it prints cleanly in either theme. */}
            <article className="rounded-2xl border-2 border-black bg-white p-6 text-black">
                <p className="flex items-center gap-2 text-lg font-semibold tracking-[-0.04em]">
                    {/* A plain img so it is ready as soon as the label prints. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/icon.svg" alt="" className="h-7 w-7" /> smartslot
                </p>
                <p className="mt-4 text-xs uppercase">Deliver to</p>
                <p className="text-2xl font-bold">{booking.recipientName}</p>
                <p className="break-words">{booking.deliveryAddress}</p>
                <p className="text-3xl font-bold tracking-widest">{booking.recipientPincode}</p>
                <hr className="my-4 border-black" />
                <div className="flex items-end justify-between gap-4">
                    <div className="min-w-0 text-sm">
                        <p>From: <strong>{booking.senderName}</strong></p>
                        <p>Weight: <strong>{booking.parcelWeight} kg</strong></p>
                        {booking.deliveryDate && <p>Date: <strong>{formatDate(booking.deliveryDate)}</strong></p>}
                        <p>Window: <strong>{booking.deliveryTime}</strong></p>
                        <p className="mt-3 break-all font-mono text-xs">{label.trackingNumber}</p>
                    </div>
                    {/* A generated data URL, so next/image has nothing to optimize. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={label.qr} alt="Tracking QR code" className="h-28 w-28 shrink-0" />
                </div>
            </article>
        </div>
    );
}
