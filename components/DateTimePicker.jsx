"use client";

const PICKUP_SLOTS = [
    { label: "10 AM - 12 PM", value: "10:00-12:00" },
    { label: "12 PM - 2 PM", value: "12:00-14:00" },
    { label: "2 PM - 4 PM", value: "14:00-16:00" },
    { label: "4 PM - 6 PM", value: "16:00-18:00" },
];

// Today's date in the visitor's time zone, as YYYY-MM-DD.
const today = () => new Date().toLocaleDateString("en-CA");

export default function DateTimePicker({ value, onChange }) {
    return (
        <>
            <div>
                <label className="label" htmlFor="pickupDate">Pickup date</label>
                <input id="pickupDate" type="date" min={today()} required className="input"
                    value={value.date} onChange={(e) => onChange({ ...value, date: e.target.value })} />
            </div>
            <div>
                <label className="label" htmlFor="pickupSlot">Pickup time</label>
                <select id="pickupSlot" required className="input"
                    value={value.timeSlot} onChange={(e) => onChange({ ...value, timeSlot: e.target.value })}>
                    <option value="">Choose a time</option>
                    {PICKUP_SLOTS.map((slot) => <option key={slot.value} value={slot.value}>{slot.label}</option>)}
                </select>
            </div>
        </>
    );
}
