"use client";

import axios from "axios";
import { useCallback, useState } from "react";
import { FaCheckCircle, FaMapMarkerAlt } from "react-icons/fa";
import DateTimePicker from "@/components/DateTimePicker";
import LocationModal from "@/components/LocationModal";
import SlotPicker from "@/components/SlotPicker";
import SuccessModal from "@/components/SuccessModal";
import { distanceKm } from "@/lib/geo";
import { saveBooking } from "@/lib/savedBookings";

const DEFAULT_CENTER = { lat: 18.5204, lng: 73.8567 }; // Pune

const EMPTY_FORM = {
  senderName: "",
  senderPhone: "",
  senderPincode: "",
  recipientName: "",
  recipientPhone: "",
  recipientEmail: "",
  recipientPincode: "",
  pickupAddress: "",
  deliveryAddress: "",
  parcelWeight: "",
  deliveryDate: "",
  deliveryTime: "",
  pickupLocation: null,
  deliveryLocation: null,
  pickupDateTime: { date: "", timeSlot: "" },
};

const PHONE = { type: "tel", inputMode: "tel", pattern: "(\\+91[ \\-]?)?[0-9]{10}", title: "10-digit mobile number, optionally starting with +91" };
const PINCODE = { inputMode: "numeric", pattern: "[0-9]{6}", maxLength: 6, title: "6-digit pincode" };

// Looks up an address with Google Geocoding. Returns null if unavailable.
async function geocode(address) {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!key || address.trim().length < 3) return null;
  try {
    const { data } = await axios.get("https://maps.googleapis.com/maps/api/geocode/json", { params: { address, key } });
    return data.results[0]?.geometry.location ?? null;
  } catch {
    return null;
  }
}

function Section({ title, children }) {
  return (
    <fieldset className="card">
      <legend className="sr-only">{title}</legend>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export default function SendParcel() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [picking, setPicking] = useState(null); // { field, title, start }
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0); // bumps to reload availability
  const [isLoading, setIsLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(null); // { trackingId, email }

  const set = (name, value) => setForm((current) => ({ ...current, [name]: value }));
  const closePicker = useCallback(() => setPicking(null), []);
  const closeSuccess = useCallback(() => setConfirmation(null), []);

  const openPicker = async (field, address, title) => {
    const start = form[field] ?? (await geocode(address)) ?? DEFAULT_CENTER;
    setPicking({ field, title, start });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.pickupLocation || !form.deliveryLocation) {
      setError("Please set both the pickup and delivery locations on the map.");
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await axios.post("/api/booking", form);
      saveBooking(data.tracking.trackingNumber);
      setConfirmation({
        trackingId: data.tracking.trackingNumber,
        email: data.booking.recipientEmail && { address: data.booking.recipientEmail, sent: data.emailSent },
      });
      setForm(EMPTY_FORM);
      setVersion((v) => v + 1);
    } catch (err) {
      const { status, data } = err.response ?? {};
      setError(status === 400 || status === 409
        ? data?.error || "Some details were not accepted. Please check the form."
        : "We couldn't save your booking. Please try again in a moment.");
      if (status === 409) {
        set("deliveryTime", "");
        setVersion((v) => v + 1);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const input = (name, label, props = {}) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} className="input" required value={form[name]} onChange={(e) => set(name, e.target.value)} {...props} />
    </div>
  );

  const address = (name, label, field) => {
    const location = form[field];
    return (
      <div className="sm:col-span-2">
        <label className="label" htmlFor={name}>{label}</label>
        <textarea id={name} rows={2} required className="input" value={form[name]} onChange={(e) => set(name, e.target.value)} />
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-secondary" onClick={() => openPicker(field, form[name], `${label} on map`)}>
            <FaMapMarkerAlt aria-hidden /> {location ? "Adjust pin" : "Set on map"}
          </button>
          {location && (
            <span className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400">
              <FaCheckCircle aria-hidden /> Pinned at {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="page max-w-3xl">
      <h1 className="title">Send a parcel</h1>
      <p className="mt-1 text-body">All fields are required unless marked optional.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <Section title="Sender">
          {input("senderName", "Name", { autoComplete: "name" })}
          {input("senderPhone", "Phone", PHONE)}
          {input("senderPincode", "Pincode", PINCODE)}
        </Section>

        <Section title="Recipient">
          {input("recipientName", "Name")}
          {input("recipientPhone", "Phone", PHONE)}
          {input("recipientPincode", "Pincode", PINCODE)}
          {input("recipientEmail", "Email (optional, to send the tracking link)", { type: "email", required: false, maxLength: 254, autoComplete: "off" })}
        </Section>

        <Section title="Pickup">
          {address("pickupAddress", "Pickup address", "pickupLocation")}
          <DateTimePicker value={form.pickupDateTime} onChange={(value) => set("pickupDateTime", value)} />
        </Section>

        <Section title="Delivery">
          {address("deliveryAddress", "Delivery address", "deliveryLocation")}
          <div className="sm:col-span-2">
            <SlotPicker date={form.deliveryDate} slot={form.deliveryTime} minDate={form.pickupDateTime.date} version={version}
              onChange={({ date, slot }) => setForm((current) => ({ ...current, deliveryDate: date, deliveryTime: slot }))} />
          </div>
          {input("parcelWeight", "Parcel weight (kg)", { type: "number", min: "0.01", step: "0.01" })}
        </Section>

        {form.pickupLocation && form.deliveryLocation && (
          <p className="panel text-sm">
            Straight-line distance: <strong className="text-ink">{distanceKm(form.pickupLocation, form.deliveryLocation).toFixed(1)} km</strong>
          </p>
        )}

        {error && <p role="alert" className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

        <button type="submit" disabled={isLoading} className="btn-primary w-full py-3">
          {isLoading ? "Booking..." : "Confirm booking"}
        </button>
      </form>

      {picking && (
        <LocationModal
          title={picking.title}
          start={picking.start}
          onCancel={closePicker}
          onConfirm={(location) => {
            set(picking.field, location);
            closePicker();
          }}
        />
      )}
      {confirmation && <SuccessModal {...confirmation} onClose={closeSuccess} />}
    </div>
  );
}
