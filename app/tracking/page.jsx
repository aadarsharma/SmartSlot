"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function TrackingPage() {
  const router = useRouter();
  const [trackingNumber, setTrackingNumber] = useState("");

  // Support links of the form /tracking?trackingNumber=...
  useEffect(() => {
    const fromQuery = new URLSearchParams(window.location.search).get("trackingNumber");
    if (fromQuery) {
      router.replace(`/tracking/${encodeURIComponent(fromQuery)}`);
    }
  }, [router]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = trackingNumber.trim();
    if (value) {
      router.push(`/tracking/${encodeURIComponent(value)}`);
    }
  };

  return (
    <div className="page max-w-2xl">
      <h1 className="text-3xl font-bold">Track a parcel</h1>
      <form onSubmit={handleSubmit} className="card mt-6">
        <label className="label" htmlFor="trackingNumber">Tracking number</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input id="trackingNumber" className="input" required value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)} placeholder="Paste your tracking number" />
          <button className="btn-primary">Track</button>
        </div>
        <p className="mt-4 text-sm text-slate-600">
          Booked from this browser? Find it under <Link href="/manage" className="font-semibold text-brand-700 hover:underline">My Deliveries</Link>.
        </p>
      </form>
    </div>
  );
}
