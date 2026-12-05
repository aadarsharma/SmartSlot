"use client";

import { useState } from "react";
import { DELIVERY_SLOTS } from "@/lib/timeSlots";

export default function ChangeTimeSlot({ trackingNumber, current, onUpdated }) {
    const [newTimeSlot, setNewTimeSlot] = useState("");
    const [message, setMessage] = useState(null); // { ok, text }
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        setLoading(true);

        try {
            const response = await fetch("/api/reschedule", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ trackingNumber, newDeliveryTime: newTimeSlot }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || "Something went wrong");
            }
            setNewTimeSlot("");
            setMessage({ ok: true, text: "Delivery window updated." });
            onUpdated?.();
        } catch (error) {
            setMessage({ ok: false, text: error.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <label className="label" htmlFor="newSlot">New delivery window</label>
            <select id="newSlot" required className="input" value={newTimeSlot} onChange={(e) => setNewTimeSlot(e.target.value)}>
                <option value="">Choose a window</option>
                {DELIVERY_SLOTS.filter((slot) => slot !== current).map((slot) => <option key={slot}>{slot}</option>)}
            </select>
            <button type="submit" disabled={loading} className="btn-primary mt-3 w-full">
                {loading ? "Updating..." : "Update window"}
            </button>
            {message && (
                <p role="status" className={`mt-3 text-sm ${message.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>{message.text}</p>
            )}
        </form>
    );
}
