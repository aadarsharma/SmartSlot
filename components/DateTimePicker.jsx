"use client"

import React, { useState } from 'react';

const DateTimePicker = ({ label, onChange }) => {
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTimeSlot, setSelectedTimeSlot] = useState('');

    const timeSlots = [
        { label: '10am - 12pm', value: '10:00-12:00' },
        { label: '12pm - 2pm', value: '12:00-14:00' },
        { label: '2pm - 4pm', value: '14:00-16:00' },
        { label: '4pm - 6pm', value: '16:00-18:00' },
    ];

    const handleDateChange = (e) => {
        const dateValue = e.target.value;
        setSelectedDate(dateValue);

        // Only call onChange when both date and time slot are selected
        if (dateValue && selectedTimeSlot) {
            onChange({ date: dateValue, timeSlot: selectedTimeSlot });
        }
    };

    const handleTimeSlotChange = (e) => {
        const timeSlotValue = e.target.value;
        setSelectedTimeSlot(timeSlotValue);

        // Only call onChange when both date and time slot are selected
        if (selectedDate && timeSlotValue) {
            onChange({ date: selectedDate, timeSlot: timeSlotValue });
        }
    };

    return (
        <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2 ">{label}</label>
            <div className="mb-4">
                <input
                    type="date"
                    value={selectedDate}
                    onChange={handleDateChange}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                />
            </div>
            <div>
                <label className="block text-gray-700">Select Time Slot:</label>
                <select
                    value={selectedTimeSlot}
                    onChange={handleTimeSlotChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                >
                    <option value="">Choose a time slot</option>
                    {timeSlots.map((slot) => (
                        <option key={slot.value} value={slot.value}>
                            {slot.label}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
};

export default DateTimePicker;
