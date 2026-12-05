"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

// Leaflet needs the browser, so import this component with `ssr: false`.
const pin = new L.Icon({ iconUrl: "/images/pin.svg", iconSize: [40, 48], iconAnchor: [20, 45] });

function Picker({ onPick }) {
    useMapEvents({ click: (e) => onPick(e.latlng) });
    return null;
}

function Recenter({ position }) {
    const map = useMap();
    useEffect(() => {
        map.panTo(position);
    }, [map, position]);
    return null;
}

export default function Map({ position, onPick, zoom = 14 }) {
    return (
        <MapContainer center={position} zoom={zoom} style={{ height: "300px", width: "100%" }} className="z-0 rounded-xl">
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <Marker
                position={position}
                icon={pin}
                draggable={Boolean(onPick)}
                eventHandlers={onPick ? { dragend: (e) => onPick(e.target.getLatLng()) } : {}}
            />
            {onPick && <Picker onPick={onPick} />}
            <Recenter position={position} />
        </MapContainer>
    );
}
