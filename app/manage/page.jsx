"use client"
import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import axios from 'axios';
import ChangeTimeSlot from '@/components/ChangeSlotTime';
import Modal from '@/components/Modal';
import { getSavedBookings, removeBooking, saveBooking } from '@/lib/savedBookings';
import { shareBooking } from '@/lib/shareLinks';

const FINISHED = ['Delivered', 'Cancelled'];
const LOCKED = ['OutForDelivery', ...FINISHED];
const buttonClass = "bg-red-600 text-white px-3 py-1 rounded-md";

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

  const renderRow = ({ id, data, error }) => {
    const latest = data?.updates?.[data.updates.length - 1];

    return (
      <div key={id} className="flex flex-wrap gap-3 justify-between items-center bg-gray-200 p-3 rounded-md">
        <div>
          <p className="font-bold break-all">{id}</p>
          {error ? (
            <p className="text-red-600">{error}</p>
          ) : (
            <>
              <p className="flex items-center">
                <Image src="/images/clock.png" width={45} height={45} alt="Clock" />
                {data.status} - {new Date(data.bookingId.pickupDateTime.date).toLocaleDateString()} pickup, delivery {data.bookingId.deliveryTime}
              </p>
              {latest && (
                <p className="text-sm">
                  Latest update ({new Date(latest.timestamp).toLocaleString()}): {latest.description}
                </p>
              )}
            </>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {data && (
            <>
              <Link href={`/tracking/${encodeURIComponent(id)}`} className={buttonClass}>Track</Link>
              {!LOCKED.includes(data.status) && (
                <button className={buttonClass} onClick={() => setSelectedId(id)}>Change Time</button>
              )}
              <button className={buttonClass} onClick={() => shareBooking('sms', id)}>Share via SMS</button>
              <button className={buttonClass} onClick={() => shareBooking('email', id)}>Share via Email</button>
            </>
          )}
          <button className="bg-gray-500 text-white px-3 py-1 rounded-md" onClick={() => forget(id)}>Remove</button>
        </div>
      </div>
    );
  };

  const past = bookings?.filter((b) => FINISHED.includes(b.data?.status)) ?? [];
  const active = bookings?.filter((b) => !FINISHED.includes(b.data?.status)) ?? [];

  const renderSection = (title, items, emptyText) => (
    <div className="bg-white shadow-md rounded-lg p-6 mt-6">
      <h3 className="font-bold text-2xl mb-4 text-black">{title}</h3>
      <div className="space-y-4 text-black">
        {bookings === null ? <p>Loading...</p> : items.length ? items.map(renderRow) : <p>{emptyText}</p>}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-3xl mb-2 text-black font-bold">Manage Delivery</h2>
          <p className="mb-4 text-gray-700">Bookings made in this browser appear here. You can also add one by its tracking number.</p>
          <form onSubmit={addBooking} className="flex">
            <input
              type="text"
              value={newId}
              onChange={(e) => setNewId(e.target.value)}
              placeholder="Enter Tracking Number"
              required
              className="w-full p-2 border border-gray-300 rounded-lg text-black"
            />
            <button className="bg-red-600 text-white px-4 py-2 ml-2 rounded-lg">Add</button>
          </form>
        </div>

        {renderSection('Upcoming Deliveries', active, 'No upcoming deliveries.')}
        {renderSection('Past Bookings', past, 'No past bookings.')}
      </div>
      <Modal isOpen={Boolean(selectedId)} onClose={() => setSelectedId(null)}>
        {selectedId && (
          <ChangeTimeSlot
            trackingNumber={selectedId}
            onUpdated={() => {
              setSelectedId(null);
              refresh();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
