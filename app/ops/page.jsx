"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Estimator, { DEFAULT_CONDITIONS } from "@/components/Estimator";
import StatusBadge from "@/components/StatusBadge";
import { downloadCsv } from "@/lib/csv";
import { predictMinutes } from "@/lib/deliveryModel";
import { DROP_OPTIONS } from "@/lib/preferences";
import { FINISHED_STATUSES, formatDate, STATUS_LABELS } from "@/lib/status";
import { DELIVERY_SLOTS, todayInIndia } from "@/lib/timeSlots";

const KEY = "smartslot:opsKey";

const directions = ({ lat, lng }) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export default function Operations() {
  const [apiKey, setApiKey] = useState("");
  const [draft, setDraft] = useState("");
  const [parcels, setParcels] = useState(null);
  const [filters, setFilters] = useState({ date: "", status: "", search: "" });
  const [error, setError] = useState("");
  const [conditions, setConditions] = useState(DEFAULT_CONDITIONS);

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
    if (status === "Cancelled" && !window.confirm("Cancel this booking? This can't be undone.")) return;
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

  const set = (name) => (e) => setFilters((f) => ({ ...f, [name]: e.target.value }));
  const search = filters.search.trim().toLowerCase();
  const forDate = (parcels ?? []).filter((p) => !filters.date || p.bookingId.deliveryDate === filters.date);
  const order = ({ bookingId: b }) => `${b.deliveryDate || "9999"}|${DELIVERY_SLOTS.indexOf(b.deliveryTime)}|${b.recipientPincode}`;
  // Sorted as a run sheet: by date, then window, then pincode.
  const visible = forDate
    .filter((p) => !filters.status || p.status === filters.status)
    .filter((p) => !search || [p.trackingNumber, p.bookingId.recipientName, p.bookingId.deliveryAddress, p.bookingId.recipientPincode]
      .some((v) => v?.toLowerCase().includes(search)))
    .sort((a, b) => order(a).localeCompare(order(b)));

  const active = forDate.filter((p) => !FINISHED_STATUSES.includes(p.status));
  const stats = [
    ["Total", forDate.length],
    ["Active", active.length],
    ["Out for delivery", forDate.filter((p) => p.status === "OutForDelivery").length],
    ["Delivered", forDate.filter((p) => p.status === "Delivered").length],
  ];
  const loads = DELIVERY_SLOTS.map((slot) => [slot, active.filter((p) => p.bookingId.deliveryTime === slot).length]);
  const busiest = Math.max(1, ...loads.map(([, n]) => n));

  const estimate = (booking) => {
    const minutes = predictMinutes({ ...conditions, pickup: booking.pickupLocation, delivery: booking.deliveryLocation });
    return minutes > 0 ? `${Math.round(minutes)} min` : "unavailable";
  };

  const exportCsv = () => downloadCsv(`run-sheet-${filters.date || "all"}.csv`, [
    ["Delivery date", "Window", "Status", "Recipient", "Phone", "Address", "Pincode", "Instruction", "Note", "Tracking number"],
    ...visible.map(({ trackingNumber, status, bookingId: b }) => [
      b.deliveryDate, b.deliveryTime, STATUS_LABELS[status], b.recipientName, b.recipientPhone, b.deliveryAddress,
      b.recipientPincode, DROP_OPTIONS[b.dropPreference], b.deliveryNote, trackingNumber,
    ]),
  ]);

  return (
    <div className="page">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="title">Operations</h1>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={exportCsv} disabled={!visible.length}>Export CSV</button>
          <button type="button" className="btn-secondary" onClick={refresh}>Refresh</button>
          <button type="button" className="btn-secondary" onClick={signOut}>Lock</button>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="mt-8 grid gap-3 sm:grid-cols-[1fr_1fr_1.5fr]">
        <div>
          <label className="label" htmlFor="date">Delivery date</label>
          <div className="flex gap-2">
            <input id="date" type="date" className="input" value={filters.date} onChange={set("date")} />
            <button type="button" className="btn-secondary" onClick={() => setFilters((f) => ({ ...f, date: f.date ? "" : todayInIndia() }))}>
              {filters.date ? "All" : "Today"}
            </button>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="filter">Status</label>
          <select id="filter" className="input" value={filters.status} onChange={set("status")}>
            <option value="">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="search">Search</label>
          <input id="search" type="search" className="input" placeholder="Name, address, pincode or number" value={filters.search} onChange={set("search")} />
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="panel">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-4xl font-bold tracking-tight text-ink">{parcels ? value : "–"}</dd>
          </div>
        ))}
      </dl>

      <section className="card mt-3">
        <h2 className="text-lg font-semibold">Active parcels by window</h2>
        <ul className="mt-4 space-y-3">
          {loads.map(([slot, count]) => (
            <li key={slot} className="grid grid-cols-[1fr_2fr_2rem] items-center gap-3 text-sm">
              <span>{slot}</span>
              <span className="h-2 rounded-full bg-soft"><span className="block h-2 rounded-full bg-brand-500" style={{ width: `${(count / busiest) * 100}%` }} /></span>
              <span className="text-right font-semibold text-ink">{count}</span>
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-2 text-xs text-muted">Covers the 500 most recent bookings.</p>

      <Estimator conditions={conditions} onChange={setConditions} />

      <ul className="mt-6 space-y-3">
        {visible.map(({ trackingNumber, status, bookingId: booking }) => (
          <li key={trackingNumber} className="card flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">{booking.recipientName} <StatusBadge status={status} /></p>
              <p className="break-words text-sm text-muted">{booking.deliveryAddress} {booking.recipientPincode}</p>
              <p className="text-sm">{booking.deliveryDate ? formatDate(booking.deliveryDate) : "No date"} · {booking.deliveryTime}</p>
              {!FINISHED_STATUSES.includes(status) && (
                <p className="text-sm text-muted">Estimated delivery time: {estimate(booking)}</p>
              )}
              {(booking.deliveryNote || (booking.dropPreference && booking.dropPreference !== "handover")) && (
                <p className="mt-1 break-words text-sm font-medium text-accent">
                  {DROP_OPTIONS[booking.dropPreference]}{booking.deliveryNote && ` · ${booking.deliveryNote}`}
                </p>
              )}
              <p className="mt-2 flex flex-wrap gap-4 text-sm">
                <Link href={`/tracking/${trackingNumber}`} className="link">Details</Link>
                <Link href={`/label/${trackingNumber}`} className="link">Label</Link>
                <a href={directions(booking.deliveryLocation)} target="_blank" rel="noopener noreferrer" className="link">Directions</a>
                <a href={`tel:${booking.recipientPhone}`} className="link">Call</a>
              </p>
            </div>
            <select aria-label={`Status for ${booking.recipientName}`} className="input md:w-52" value={status}
              disabled={status === "Cancelled"} onChange={(e) => update(trackingNumber, e.target.value)}>
              {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </li>
        ))}
      </ul>
      {parcels && !visible.length && <p className="panel mt-4 text-center text-sm text-muted">No parcels to show.</p>}
    </div>
  );
}
