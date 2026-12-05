"use client";

import axios from "axios";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import ChangeSlotTime from "@/components/ChangeSlotTime";
import StatusBadge from "@/components/StatusBadge";
import { shareBooking } from "@/lib/shareLinks";
import { formatDate, formatDateTime, LOCKED_STATUSES, STATUS_LABELS, STATUS_STEPS } from "@/lib/status";

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

function Progress({ status }) {
    const reached = STATUS_STEPS.indexOf(status);
    if (reached < 0) return null;
    return (
        <div className="mt-5">
            <div className="flex gap-1" aria-hidden>
                {STATUS_STEPS.map((step, index) => (
                    <span key={step} className={`h-2 flex-1 rounded-full ${index <= reached ? "bg-brand-600" : "bg-slate-200"}`} />
                ))}
            </div>
            <p className="mt-2 text-sm text-slate-600">Step {reached + 1} of {STATUS_STEPS.length}: {STATUS_LABELS[status]}</p>
        </div>
    );
}

export default function TrackingDetail({ params }) {
    const { id: trackingNumber } = params;
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);

    const load = useCallback(() => {
        axios.get(`/api/track/${trackingNumber}`)
            .then((response) => setData(response.data))
            .catch((err) => setError(err.response?.status === 404
                ? "We couldn't find a parcel with that tracking number."
                : "Tracking is unavailable right now. Please try again shortly."));
    }, [trackingNumber]);

    useEffect(() => {
        load();
    }, [load]);

    if (error) {
        return (
            <div className="page max-w-xl text-center">
                <p role="alert" className="card text-slate-700">{error}</p>
                <Link href="/tracking" className="btn-secondary mt-4">Try another number</Link>
            </div>
        );
    }

    if (!data) {
        return <p className="page text-center">Loading tracking details...</p>;
    }

    const { bookingId: booking, status, updates } = data;
    const details = [
        ["From", booking.senderName],
        ["To", booking.recipientName],
        ["Delivery address", booking.deliveryAddress],
        ["Pickup", `${formatDate(booking.pickupDateTime.date)}, ${booking.pickupDateTime.timeSlot}`],
        ["Delivery window", booking.deliveryTime],
        ["Weight", `${booking.parcelWeight} kg`],
    ];

    return (
        <div className="page">
            <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-bold">Your parcel</h1>
                <StatusBadge status={status} />
            </div>
            <p className="mt-1 break-all font-mono text-xs text-slate-500">{decodeURIComponent(trackingNumber)}</p>

            <div className="mt-6 grid gap-5 lg:grid-cols-3">
                <div className="min-w-0 space-y-5 lg:col-span-2">
                    <section className="card">
                        <h2 className="text-lg font-semibold">Details</h2>
                        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                            {details.map(([term, value]) => (
                                <div key={term}>
                                    <dt className="text-xs uppercase tracking-wide text-slate-500">{term}</dt>
                                    <dd className="mt-0.5 break-words font-medium text-slate-900">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <Progress status={status} />
                    </section>

                    <section className="card">
                        <h2 className="mb-4 text-lg font-semibold">Delivery location</h2>
                        <Map position={booking.deliveryLocation} />
                    </section>
                </div>

                <div className="space-y-5">
                    <section className="card">
                        <h2 className="mb-4 text-lg font-semibold">Reschedule</h2>
                        {LOCKED_STATUSES.includes(status)
                            ? <p className="text-sm text-slate-600">The delivery window can no longer be changed.</p>
                            : <ChangeSlotTime trackingNumber={data.trackingNumber} current={booking.deliveryTime} onUpdated={load} />}
                    </section>

                    <section className="card">
                        <h2 className="mb-4 text-lg font-semibold">Updates</h2>
                        <ol className="space-y-4 border-l-2 border-brand-200 pl-4">
                            {[...updates].reverse().map((update) => (
                                <li key={update._id}>
                                    <p className="text-sm font-medium text-slate-900">{update.description}</p>
                                    <p className="text-xs text-slate-500">{update.location} · {formatDateTime(update.timestamp)}</p>
                                </li>
                            ))}
                        </ol>
                    </section>

                    <section className="card">
                        <h2 className="mb-3 text-lg font-semibold">Share</h2>
                        <div className="flex gap-2">
                            <button type="button" className="btn-secondary flex-1" onClick={() => shareBooking("sms", data.trackingNumber)}>SMS</button>
                            <button type="button" className="btn-secondary flex-1" onClick={() => shareBooking("email", data.trackingNumber)}>Email</button>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
