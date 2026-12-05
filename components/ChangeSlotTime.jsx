"use client";

import { useState } from "react";
import SlotPicker from "@/components/SlotPicker";

const EMPTY = { date: "", slot: "" };

export default function ChangeTimeSlot({ trackingNumber, minDate, onUpdated }) {
    const [choice, setChoice] = useState(EMPTY);
    const [message, setMessage] = useState(null); // { ok, text }
    const [loading, setLoading] = useState(false);
    const [version, setVersion] = useState(0); // bumps to reload availability

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        setLoading(true);

        try {
            const response = await fetch("/api/reschedule", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ trackingNumber, newDeliveryDate: choice.date, newDeliveryTime: choice.slot }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || "Something went wrong");
            }
            setChoice(EMPTY);
            setMessage({ ok: true, text: "Delivery updated." });
            onUpdated?.();
        } catch (error) {
            setMessage({ ok: false, text: error.message });
            setVersion((v) => v + 1);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <SlotPicker {...choice} minDate={minDate} version={version} onChange={setChoice} />
            <button type="submit" disabled={loading || !choice.slot} className="btn-primary mt-4 w-full">
                {loading ? "Updating..." : "Update delivery"}
            </button>
            {message && (
                <p role="status" className={`mt-3 text-sm ${message.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>{message.text}</p>
            )}
        </form>
    );
}
