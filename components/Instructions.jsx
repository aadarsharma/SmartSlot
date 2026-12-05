"use client";

import { useState } from "react";
import { DROP_OPTIONS, MAX_NOTE_LENGTH } from "@/lib/preferences";

export default function Instructions({ trackingNumber, booking, onSaved }) {
    const [dropPreference, setPreference] = useState(booking.dropPreference || "handover");
    const [note, setNote] = useState(booking.deliveryNote || "");
    const [message, setMessage] = useState(null);
    const [saving, setSaving] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);
        try {
            const response = await fetch("/api/instructions", {
                method: "POST",
                body: JSON.stringify({ trackingNumber, dropPreference, note }),
            });
            if (!response.ok) throw new Error((await response.json()).error);
            setMessage({ ok: true, text: "Instructions saved." });
            onSaved();
        } catch (err) {
            setMessage({ ok: false, text: err.message || "Couldn't save." });
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit}>
            <label className="label" htmlFor="dropPreference">If it arrives</label>
            <select id="dropPreference" className="input" value={dropPreference} onChange={(e) => setPreference(e.target.value)}>
                {Object.entries(DROP_OPTIONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <label className="label mt-3" htmlFor="note">Note for the delivery person</label>
            <textarea id="note" rows={2} maxLength={MAX_NOTE_LENGTH} className="input" value={note}
                onChange={(e) => setNote(e.target.value)} placeholder="Landmark, gate or floor" />
            <button type="submit" disabled={saving} className="btn-secondary mt-3 w-full">{saving ? "Saving..." : "Save instructions"}</button>
            {message && (
                <p role="status" className={`mt-3 text-sm ${message.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>{message.text}</p>
            )}
        </form>
    );
}
