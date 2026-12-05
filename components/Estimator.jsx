"use client";

import { AREAS, VEHICLES } from "@/lib/deliveryModel";

export const DEFAULT_CONDITIONS = { rating: 4.5, traffic: 2, windy: false, vehicle: "motorcycle", area: "Urban" };

const AREA_LABELS = { Metropolitian: "Metropolitan" };

// Today's rider and road conditions, fed to the delivery time model.
export default function Estimator({ conditions, onChange }) {
    const set = (name, value) => onChange({ ...conditions, [name]: value });
    const select = (name, label, options, parse = String) => (
        <div>
            <label className="label" htmlFor={name}>{label}</label>
            <select id={name} className="input" value={String(conditions[name])} onChange={(e) => set(name, parse(e.target.value))}>
                {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
        </div>
    );

    return (
        <section className="card mt-3">
            <h2 className="text-lg font-semibold">Delivery time estimate</h2>
            <p className="mt-1 text-sm text-muted">Experimental model. Set current conditions to see an estimate on each active parcel.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {select("traffic", "Traffic level", [1, 2, 3, 4].map((n) => [n, `${n} of 4`]), Number)}
                {select("windy", "Weather", [["false", "Calm"], ["true", "Windy"]], (v) => v === "true")}
                {select("vehicle", "Vehicle", VEHICLES.map((v) => [v, v[0].toUpperCase() + v.slice(1)]))}
                {select("area", "Area", AREAS.map((a) => [a, AREA_LABELS[a] || a]))}
                {select("rating", "Rider rating", [3, 3.5, 4, 4.5, 5].map((n) => [n, n.toFixed(1)]), Number)}
            </div>
        </section>
    );
}
