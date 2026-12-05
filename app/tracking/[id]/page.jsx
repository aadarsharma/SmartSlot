"use client";

import axios from "axios";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import ChangeSlotTime from "@/components/ChangeSlotTime";
import Instructions from "@/components/Instructions";
import StatusBadge from "@/components/StatusBadge";
import TrackingTools from "@/components/TrackingTools";
import { distanceKm } from "@/lib/geo";
import { FINISHED_STATUSES, formatDate, formatDateTime, LOCKED_STATUSES, STATUS_LABELS, STATUS_STEPS } from "@/lib/status";

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

function Progress({ status }) {
    const reached = STATUS_STEPS.indexOf(status);
    if (reached < 0) return null;
    return (
        <div className="mt-5">
            <div className="flex gap-1" aria-hidden>
                {STATUS_STEPS.map((step, index) => (
                    <span key={step} className={`h-2 flex-1 rounded-full ${index <= reached ? "bg-brand-600" : "bg-line"}`} />
                ))}
            </div>
            <p className="mt-2 text-sm text-body">Step {reached + 1} of {STATUS_STEPS.length}: {STATUS_LABELS[status]}</p>
        </div>
    );
}

export default function TrackingDetail({ params }) {
    const { id: trackingNumber } = params;
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);

    const load = useCallback(() => {
        axios.get(`/api/track/${trackingNumber}`)
            .then((response) => {
                setData(response.data);
                setError(null);
            })
            .catch((err) => setError(err.response?.status === 404
                ? "We couldn't find a parcel with that tracking number."
                : "Tracking is unavailable right now. Please try again shortly."));
    }, [trackingNumber]);

    useEffect(() => {
        load();
    }, [load]);

    // Check for new updates while the parcel is still moving and the tab is visible.
    const live = data && !FINISHED_STATUSES.includes(data.status);
    useEffect(() => {
        if (!live) return;
        const timer = setInterval(() => !document.hidden && load(), 20000);
        return () => clearInterval(timer);
    }, [live, load]);

    // A failed background refresh keeps showing what we already have.
    if (error && !data) {
        return (
            <div className="page max-w-xl text-center">
                <p role="alert" className="card text-body">{error}</p>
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
        ["Delivery", `${booking.deliveryDate ? `${formatDate(booking.deliveryDate)}, ` : ""}${booking.deliveryTime}`],
        ["Weight", `${booking.parcelWeight} kg`],
        ["Distance", `${distanceKm(booking.pickupLocation, booking.deliveryLocation).toFixed(1)} km (straight line)`],
    ];

    return (
        <div className="page">
            <div className="flex flex-wrap items-center gap-3">
                <h1 className="title">Your parcel</h1>
                <StatusBadge status={status} />
                {live && (
                    <span className="flex items-center gap-1.5 text-xs text-muted">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" aria-hidden /> Refreshes automatically
                    </span>
                )}
            </div>
            <p className="mt-1 break-all font-mono text-xs text-muted">{decodeURIComponent(trackingNumber)}</p>

            <div className="mt-6 grid gap-5 lg:grid-cols-3">
                <div className="min-w-0 space-y-5 lg:col-span-2">
                    <section className="card">
                        <h2 className="text-lg font-semibold">Details</h2>
                        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                            {details.map(([term, value]) => (
                                <div key={term}>
                                    <dt className="text-xs uppercase tracking-wide text-muted">{term}</dt>
                                    <dd className="mt-0.5 break-words font-medium text-ink">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <Progress status={status} />
                    </section>

                    <section className="card">
                        <h2 className="mb-4 text-lg font-semibold">Route</h2>
                        <Map position={booking.deliveryLocation} from={booking.pickupLocation} />
                    </section>
                </div>

                <div className="space-y-5">
                    <section className="card">
                        <h2 className="mb-4 text-lg font-semibold">Reschedule</h2>
                        {LOCKED_STATUSES.includes(status)
                            ? <p className="text-sm text-body">The delivery can no longer be moved.</p>
                            : <ChangeSlotTime trackingNumber={data.trackingNumber} minDate={booking.pickupDateTime.date.slice(0, 10)} onUpdated={load} />}
                    </section>

                    {!FINISHED_STATUSES.includes(status) && (
                        <section className="card">
                            <h2 className="mb-4 text-lg font-semibold">Delivery instructions</h2>
                            <Instructions trackingNumber={data.trackingNumber} booking={booking} onSaved={load} />
                        </section>
                    )}

                    <section className="card">
                        <h2 className="mb-4 text-lg font-semibold">Updates</h2>
                        <ol className="space-y-4 border-l-2 border-accent/30 pl-4">
                            {[...updates].reverse().map((update) => (
                                <li key={update._id}>
                                    <p className="text-sm font-medium text-ink">{update.description}</p>
                                    <p className="text-xs text-muted">{update.location} · {formatDateTime(update.timestamp)}</p>
                                </li>
                            ))}
                        </ol>
                    </section>

                    <TrackingTools trackingNumber={data.trackingNumber} booking={booking} status={status} onChanged={load} />
                </div>
            </div>
        </div>
    );
}
