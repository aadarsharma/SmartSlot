"use client"
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import ChangeTimeSlot from '@/components/ChangeSlotTime';
import Modal from '@/components/Modal';
import { getSavedBookings, removeBooking, saveBooking } from '@/lib/savedBookings';
import StatusBadge from '@/components/StatusBadge';
import { shareBooking } from '@/lib/shareLinks';
import { FINISHED_STATUSES, formatDate, formatDateTime, LOCKED_STATUSES } from '@/lib/status';

async function loadBooking(id) {
  try {
    const { data } = await axios.get(`/api/track/${encodeURIComponent(id)}`);
    return { id, data };
  } catch (error) {
    return {
      id,
      error: error.response?.status === 404 ? 'Not found' : 'Could not be loaded',
    };
  }
}

export default function Delivery() {
  const [bookings, setBookings] = useState(null);
  const [newId, setNewId] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const refresh = useCallback(async () => {
    setBookings(await Promise.all(getSavedBookings().map(loadBooking)));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addBooking = (e) => {
    e.preventDefault();
    if (!newId.trim()) return;
    saveBooking(newId.trim());
    setNewId('');
    refresh();
  };

  const forget = (id) => {
    removeBooking(id);
    refresh();
  };

  const closeModal = useCallback(() => setSelectedId(null), []);

  const renderRow = ({ id, data, error }) => {
    const latest = data?.updates?.[data.updates.length - 1];
    const booking = data?.bookingId;

    return (
      <li key={id} className="card">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold text-ink">{booking ? `To ${booking.recipientName}` : error}</p>
            <p className="break-all font-mono text-xs text-muted">{id}</p>
          </div>
          {data && <StatusBadge status={data.status} />}
        </div>
        {booking && (
          <p className="mt-3 text-sm">
            Pickup {formatDate(booking.pickupDateTime.date)} · Delivery {booking.deliveryDate && `${formatDate(booking.deliveryDate)}, `}{booking.deliveryTime}
          </p>
        )}
        {latest && (
          <p className="mt-1 text-sm text-muted">
            Latest ({formatDateTime(latest.timestamp)}): {latest.description}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {data && (
            <>
              <Link href={`/tracking/${encodeURIComponent(id)}`} className="btn-primary">Track</Link>
              {!LOCKED_STATUSES.includes(data.status) && (
                <button type="button" className="btn-secondary" onClick={() => setSelectedId(id)}>Reschedule</button>
              )}
              <button type="button" className="btn-secondary" onClick={() => shareBooking('sms', id)}>Share via SMS</button>
              <button type="button" className="btn-secondary" onClick={() => shareBooking('email', id)}>Share via email</button>
            </>
          )}
          <button type="button" className="btn text-muted hover:text-red-600 dark:text-red-400" onClick={() => forget(id)}>Remove</button>
        </div>
      </li>
    );
  };

  const past = bookings?.filter((b) => FINISHED_STATUSES.includes(b.data?.status)) ?? [];
  const active = bookings?.filter((b) => !FINISHED_STATUSES.includes(b.data?.status)) ?? [];
  const selected = bookings?.find((b) => b.id === selectedId);

  const renderSection = (title, items, emptyText) => (
    <section className="mt-8">
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      {bookings === null ? <p>Loading...</p> : items.length
        ? <ul className="space-y-4">{items.map(renderRow)}</ul>
        : <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">{emptyText}</p>}
    </section>
  );

  return (
    <div className="page max-w-3xl">
      <h1 className="title">My deliveries</h1>
      <p className="mt-1 text-body">Bookings made in this browser appear here. You can also add one by its tracking number.</p>
      <form onSubmit={addBooking} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input aria-label="Tracking number" className="input" required value={newId}
          onChange={(e) => setNewId(e.target.value)} placeholder="Tracking number" />
        <button className="btn-primary">Add</button>
      </form>

      {renderSection('Upcoming', active, <>Nothing scheduled. <Link href="/booking" className="font-semibold text-accent">Send a parcel</Link>.</>)}
      {renderSection('Past', past, 'No past deliveries yet.')}

      <Modal isOpen={Boolean(selected)} onClose={closeModal} title="Reschedule delivery">
        {selected && (
          <ChangeTimeSlot
            trackingNumber={selected.id}
            minDate={selected.data?.bookingId.pickupDateTime.date.slice(0, 10)}
            onUpdated={() => {
              closeModal();
              refresh();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
