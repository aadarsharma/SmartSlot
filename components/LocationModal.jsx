"use client"

import React, { useEffect, useState } from 'react';

const MapContainer = dynamic(() => import("react-leaflet").then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then(mod => mod.Popup), { ssr: false });

import 'leaflet/dist/leaflet.css';
import dynamic from 'next/dynamic';
import { useMapEvents } from 'react-leaflet';

let locationPickerIcon = null;

function LocationMarker({ location, setLocation }) {

    useMapEvents({
        click(e) {
            setLocation(e.latlng);
        },
    });

    return location === null ? null : (
        <Marker
            position={location}
            draggable
            icon={locationPickerIcon}
            eventHandlers={{
                dragend(e) {
                    setLocation(e.target.getLatLng()); // Update location when marker is dragged
                },
            }}
        />
    );
}
const LocationModal = ({ isOpen, onClose, location, setLocation }) => {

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

    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isOpen || !isClient) return null;
    const center = { lat: 28.6139, lng: 77.209 };

    try {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
                <div className="bg-white p-4 rounded-lg shadow-md w-11/12 max-w-lg">
                    <h3 className="text-lg font-bold mb-2">Select Location</h3>
                    <MapContainer center={location || center} zoom={15} style={{ height: '300px', width: '100%' }}>
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        <LocationMarker location={location} setLocation={setLocation} />
                    </MapContainer>
                    <div className="flex justify-between mt-4">
                        <button
                            onClick={() => onClose(null)}
                            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-600 transition duration-200"
                        >
                            Close
                        </button>
                        <button
                            onClick={() => onClose(location)}
                            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition duration-200"
                        >
                            Select
                        </button>
                    </div>
                </div>
            </div>
        );
    } catch (error) {
        console.error("Error in LocationModal:", error);
        return null; // Optionally return null to avoid crashing
    }
};

export default LocationModal;
