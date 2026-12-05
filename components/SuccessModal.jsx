"use client";

import Link from "next/link";
import { useState } from "react";
import Modal from "@/components/Modal";

export default function SuccessModal({ trackingId, onClose }) {
    const [copied, setCopied] = useState(false);

    const copy = () => navigator.clipboard?.writeText(trackingId).then(() => setCopied(true), () => {});

    return (
        <Modal isOpen onClose={onClose} title="Booking confirmed">
            <p className="text-sm text-slate-600">Keep this tracking number to follow or reschedule your parcel.</p>
            <p className="mt-3 break-all rounded-lg bg-slate-100 px-3 py-2 font-mono text-sm text-slate-900">{trackingId}</p>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button type="button" className="btn-secondary" onClick={copy}>{copied ? "Copied" : "Copy number"}</button>
                <Link href={`/tracking/${trackingId}`} className="btn-primary">Track parcel</Link>
            </div>
        </Modal>
    );
}
