"use client";

import { useEffect, useState } from "react";
import { lastBookableDate, todayInIndia } from "@/lib/timeSlots";

// Delivery date plus window, showing how many places are left.
export default function SlotPicker({ date, slot, minDate, onChange, version = 0 }) {
    const [slots, setSlots] = useState(null);
    const [error, setError] = useState("");
    const today = todayInIndia();
    const earliest = minDate && minDate > today ? minDate : today;

    useEffect(() => {
        setSlots(null);
        setError("");
        if (!date) return;
        let stale = false;
        fetch(`/api/slots?date=${date}`, { cache: "no-store" })
            .then(async (response) => {
                const data = await response.json();
                if (!response.ok) throw new Error(data.error);
                if (!stale) setSlots(data);
            })
            .catch((err) => !stale && setError(err.message || "Couldn't load delivery windows."));
        return () => {
            stale = true;
        };
    }, [date, version]);

    return (
        <div className="space-y-3">
            <div>
                <label className="label" htmlFor="deliveryDate">Delivery date</label>
                <input id="deliveryDate" type="date" required className="input" min={earliest} max={lastBookableDate()}
                    value={date} onChange={(e) => onChange({ date: e.target.value, slot: "" })} />
            </div>
            <fieldset>
                <legend className="label">Delivery window</legend>
                {!date && <p className="text-sm text-muted">Pick a date to see what&apos;s free.</p>}
                {date && !slots && !error && <p className="text-sm text-muted">Checking availability...</p>}
                {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                <div className="grid gap-2 sm:grid-cols-2">
                    {slots?.map(({ slot: name, remaining }) => (
                        <label key={name}
                            className={`flex cursor-pointer flex-col rounded-2xl px-4 py-3 text-sm ring-1 has-[:focus-visible]:ring-2 ${slot === name ? "bg-tint ring-accent" : "bg-soft ring-transparent"} ${remaining ? "" : "cursor-not-allowed opacity-50"}`}>
                            <input type="radio" name="deliverySlot" className="sr-only" required value={name}
                                disabled={!remaining} checked={slot === name} onChange={() => onChange({ date, slot: name })} />
                            <span className="font-medium text-ink">{name}</span>
                            <span className={remaining > 0 && remaining <= 3 ? "text-amber-600 dark:text-amber-400" : "text-muted"}>
                                {remaining ? `${remaining} ${remaining === 1 ? "place" : "places"} left` : "Unavailable"}
                            </span>
                        </label>
                    ))}
                </div>
            </fieldset>
        </div>
    );
}
