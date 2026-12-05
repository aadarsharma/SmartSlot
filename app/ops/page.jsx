"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { FINISHED_STATUSES, formatDate, STATUS_LABELS } from "@/lib/status";

const KEY = "smartslot:opsKey";

export default function Operations() {
  const [apiKey, setApiKey] = useState("");
  const [draft, setDraft] = useState("");
  const [parcels, setParcels] = useState(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

  // The key is kept for this tab only.
  useEffect(() => setApiKey(sessionStorage.getItem(KEY) || ""), []);

  const signOut = () => {
    sessionStorage.removeItem(KEY);
    setApiKey("");
    setParcels(null);
  };

  const call = useCallback(async (options = {}) => {
    const response = await fetch("/api/ops", { ...options, headers: { "x-api-key": apiKey }, cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.error), { status: response.status });
    return data;
  }, [apiKey]);

  const refresh = useCallback(async () => {
    try {
      setParcels(await call());
      setError("");
    } catch (err) {
      if (err.status === 401) {
        sessionStorage.removeItem(KEY);
        setApiKey("");
      }
      setError(err.message);
    }
  }, [call]);

  useEffect(() => {
    if (apiKey) refresh();
  }, [apiKey, refresh]);

  const signIn = (e) => {
    e.preventDefault();
    sessionStorage.setItem(KEY, draft.trim());
    setApiKey(draft.trim());
    setDraft("");
    setError("");
  };

  const update = async (trackingNumber, status) => {
    try {
      await call({ method: "PATCH", body: JSON.stringify({ trackingNumber, status }) });
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!apiKey) {
    return (
      <div className="page max-w-md">
        <h1 className="title">Operations</h1>
        <p className="mt-3 text-muted">For delivery staff. Enter the access key to view and update parcels.</p>
        <form onSubmit={signIn} className="card mt-8">
          <label className="label" htmlFor="opsKey">Access key</label>
          <input id="opsKey" type="password" required autoComplete="off" className="input" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <button className="btn-primary mt-4 w-full">Open dashboard</button>
          {error && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </form>
      </div>
    );
  }

  const all = parcels ?? [];
  const finished = all.filter((p) => FINISHED_STATUSES.includes(p.status));
  const stats = [
    ["Total", all.length],
    ["Active", all.length - finished.length],
    ["Out for delivery", all.filter((p) => p.status === "OutForDelivery").length],
    ["Delivered", all.filter((p) => p.status === "Delivered").length],
  ];
  const visible = filter ? all.filter((p) => p.status === filter) : all;

  return (
    <div className="page">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="title">Operations</h1>
        <div className="flex gap-2">
          <button type="button" className="btn-secondary" onClick={refresh}>Refresh</button>
          <button type="button" className="btn-secondary" onClick={signOut}>Lock</button>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

      <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="panel">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-4xl font-bold tracking-tight text-ink">{parcels ? value : "–"}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-muted">Counts cover the 100 most recent bookings.</p>

      <div className="mt-6 max-w-xs">
        <label className="label" htmlFor="filter">Show</label>
        <select id="filter" className="input" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>

      <ul className="mt-4 space-y-3">
        {visible.map(({ trackingNumber, status, bookingId: booking }) => (
          <li key={trackingNumber} className="card flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">{booking.recipientName} <StatusBadge status={status} /></p>
              <p className="break-words text-sm text-muted">{booking.deliveryAddress}</p>
              <p className="text-sm">{formatDate(booking.pickupDateTime.date)} · {booking.deliveryTime}</p>
              <Link href={`/tracking/${trackingNumber}`} className="link break-all font-mono text-xs">{trackingNumber}</Link>
            </div>
            <select aria-label={`Status for ${booking.recipientName}`} className="input md:w-52" value={status} onChange={(e) => update(trackingNumber, e.target.value)}>
              {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </li>
        ))}
      </ul>
      {parcels && !visible.length && <p className="panel mt-4 text-center text-sm text-muted">No parcels to show.</p>}
    </div>
  );
}
