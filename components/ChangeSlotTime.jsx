"use client"
import { useState } from 'react';
import { DELIVERY_SLOTS } from '@/lib/timeSlots';

const ChangeTimeSlot = ({ trackingNumber, onUpdated }) => {
    const [newTimeSlot, setNewTimeSlot] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const response = await fetch('/api/reschedule', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ trackingNumber, newDeliveryTime: newTimeSlot }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Something went wrong');
            }

            alert('Booking updated successfully');
            onUpdated?.();
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md  text-gray-900">
            <h2 className="text-xl font-semibold mb-4 text-center">Change Time Slot</h2>
            <form onSubmit={handleSubmit} className="flex flex-col">
                <label className="mb-2 text-gray-700">Select a Time Slot</label>
                <select
                    value={newTimeSlot}
                    onChange={(e) => setNewTimeSlot(e.target.value)}
                    required
                    className="p-2 border border-gray-300 rounded mb-4 focus:outline-none focus:ring focus:ring-blue-400"
                >
                    <option value="">Select a time slot</option>
                    {DELIVERY_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                            {slot}
                        </option>
                    ))}
                </select>
                <button
                    type="submit"
                    disabled={loading}
                    className={`py-2 px-4 font-semibold text-white rounded ${loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'
                        } transition duration-200`}
                >
                    {loading ? 'Updating...' : 'Update Time Slot'}
                </button>
            </form>
            {error && <p className="mt-4 text-red-600">{error}</p>}
        </div>
    );
};

export default ChangeTimeSlot;
