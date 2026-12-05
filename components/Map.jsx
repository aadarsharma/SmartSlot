"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents } from "react-leaflet";

// Leaflet needs the browser, so import this component with `ssr: false`.
const pin = new L.Icon({ iconUrl: "/images/pin.svg", iconSize: [40, 48], iconAnchor: [20, 45] });

function Picker({ onPick }) {
    useMapEvents({ click: (e) => onPick(e.latlng) });
    return null;
}

// Keeps the pin in view, or both ends of the route when there is a starting point.
function Recenter({ position, from }) {
    const map = useMap();
    const { lat, lng } = position;
    const fromLat = from?.lat;
    const fromLng = from?.lng;
    useEffect(() => {
        if (fromLat === undefined) map.panTo([lat, lng]);
        else map.fitBounds([[fromLat, fromLng], [lat, lng]], { padding: [48, 48], maxZoom: 15 });
    }, [map, lat, lng, fromLat, fromLng]);
    return null;
}

export default function Map({ position, from, onPick, zoom = 14 }) {
    return (
        <MapContainer center={position} zoom={zoom} style={{ height: "300px", width: "100%" }} className="z-0 rounded-2xl">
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
            {from && (
                <>
                    <Polyline positions={[from, position]} pathOptions={{ color: "#c13a73", weight: 3, dashArray: "6 8" }} />
                    <CircleMarker center={from} radius={7} pathOptions={{ color: "#fff", weight: 2, fillColor: "#4e1244", fillOpacity: 1 }} />
                </>
            )}
            {onPick && <Picker onPick={onPick} />}
            <Recenter position={position} from={from} />
        </MapContainer>
    );
}
