"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import Modal from "@/components/Modal";

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

// Mounted only while open, so the draft pin is discarded unless confirmed.
export default function LocationModal({ title, start, onCancel, onConfirm }) {
    const [position, setPosition] = useState(start);

    return (
        <Modal isOpen onClose={onCancel} title={title}>
            <p className="mb-3 text-sm text-slate-600">Click the map or drag the pin to the exact spot.</p>
            <Map position={position} onPick={setPosition} />
            <div className="mt-4 flex justify-end gap-2">
                <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
                <button type="button" className="btn-primary" onClick={() => onConfirm({ lat: position.lat, lng: position.lng })}>Use this location</button>
            </div>
        </Modal>
    );
}
