"use client";

import axios from "axios";
import { FaUser, FaMapMarkerAlt, FaWeightHanging, FaBoxOpen, FaClock, FaTruck, FaMapSigns } from "react-icons/fa";
import React, { useState, useEffect, useCallback } from "react";

const MapContainer = dynamic(() => import("react-leaflet").then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then(mod => mod.Popup), { ssr: false });

const ChangeSlotTime = dynamic(() => import('@/components/ChangeSlotTime'), { ssr: false });

import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";

let locationPickerIcon = null;

export default function TrackingPage({ params }) {

    useEffect(() => {
        if (typeof window !== "undefined") {
            const L = require("leaflet");
            locationPickerIcon = new L.Icon({
                iconUrl: "../images/location-picker-icon.png",
                iconSize: [40, 40],
                iconAnchor: [20, 40],
                popupAnchor: [0, -40],
            });
        }
    }, []);

    const { id: trackingNumber } = params;

    const [trackingData, setTrackingData] = useState(null);
    const [error, setError] = useState(null);

    const loadTracking = useCallback(() => {
        axios.get(`/api/track/${trackingNumber}`)
            .then((response) => {
                setTrackingData(response.data);
            })
            .catch(() => {
                setError("Unable to fetch tracking data. Please try again.");
            });
    }, [trackingNumber]);

    useEffect(() => {
        loadTracking();
    }, [loadTracking]);

    if (error) {
        return <div className="text-center text-red-600 mt-10 font-bold">{error}</div>;
    }

    if (!trackingData) {
        return <div className="text-center mt-10 text-lg font-semibold">Loading tracking data...</div>;
    }

    // Destructuring tracking data
    const { bookingId, status, updates } = trackingData;
    const { pickupLocation, deliveryLocation, pickupDateTime, senderName, recipientName, deliveryAddress, parcelWeight, deliveryTime } = bookingId;

    return (
        <div className="min-h-screen bg-gray-50 text-gray-700">
            <div className="p-8 max-w-6xl mx-auto flex-col">
                <h1 className="text-3xl font-bold mb-8">Tracking Information</h1>

                {/* Booking Details */}
                <div className="bg-white p-6 rounded-lg shadow-md mb-6">
                    <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-gray-700">
                        <FaBoxOpen className="text-blue-600" /> Booking Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <p className="flex items-center gap-2">
                            <FaUser className="text-blue-600" /> <strong>Sender:</strong> {senderName}
                        </p>
                        <p className="flex items-center gap-2">
                            <FaUser className="text-blue-600" /> <strong>Recipient:</strong> {recipientName}
                        </p>
                        <p className="flex items-center gap-2">
                            <FaMapMarkerAlt className="text-blue-600" /> <strong>Pickup Location:</strong> {pickupLocation.lat}, {pickupLocation.lng}
                        </p>
                        <p className="flex items-center gap-2">
                            <FaMapMarkerAlt className="text-blue-600" /> <strong>Delivery Address:</strong> {deliveryAddress}
                        </p>
                        <p className="flex items-center gap-2">
                            <FaWeightHanging className="text-blue-600" /> <strong>Parcel Weight:</strong> {parcelWeight} kg
                        </p>
                        <p className="flex items-center gap-2">
                            <FaClock className="text-blue-600" /> <strong>Pickup Date and Time Slot:</strong> {new Date(pickupDateTime.date).toLocaleDateString()} ({pickupDateTime.timeSlot})
                        </p>

                        {/* Delivery Slot */}
                        <p className="flex items-center gap-2">
                            <FaClock className="text-blue-600" /> <strong>Delivery Slot:</strong> {deliveryTime}
                        </p>
                        <p className="flex items-center gap-2">
                            <FaTruck className="text-blue-600" /> <strong>Status:</strong> {status}
                        </p>
                    </div>
                </div>

                {/* Updates */}
                <div className="bg-white p-6 rounded-lg shadow-md mb-6">
                    <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-gray-700">
                        <FaMapSigns className="text-blue-600" /> Updates
                    </h3>
                    {updates.map((update, index) => (
                        <div key={index} className="mb-4">
                            <p className="flex items-center gap-2">
                                <FaMapMarkerAlt className="text-blue-600" /> <strong>Location:</strong> {update.location}
                            </p>
                            <p className="flex items-center gap-2">
                                <FaClock className="text-blue-600" /> <strong>Timestamp:</strong> {new Date(update.timestamp).toLocaleString()}
                            </p>
                            <p className="flex items-center gap-2">
                                <FaTruck className="text-blue-600" /> <strong>Description:</strong> {update.description}
                            </p>
                        </div>
                    ))}
                </div>
                <div className="flex">

                    {/* Delivery */}
                    <ChangeSlotTime trackingNumber={trackingNumber} onUpdated={loadTracking} />

                    {/* Map Display */}
                    <div className="bg-white p-6 rounded-lg shadow-md mb-6 w-full max-w-3xl mx-auto">
                        {deliveryLocation && (
                            <div className="bg-white p-6 rounded-lg shadow-md">
                                <h3 className="text-xl font-semibold mb-4 text-gray-700">Delivery Location</h3>
                                <MapContainer center={deliveryLocation} zoom={13} style={{ height: "300px", width: "100%" }}>
                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
                                    <Marker position={deliveryLocation} icon={locationPickerIcon}>
                                        <Popup>{deliveryAddress}</Popup>
                                    </Marker>
                                </MapContainer>
                                <p className="mt-2 text-sm text-gray-600">{deliveryAddress}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
