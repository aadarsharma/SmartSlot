"use client";

import Link from "next/link";
import { useState } from "react";
import Modal from "@/components/Modal";

export default function SuccessModal({ trackingId, email, onClose }) {
    const [copied, setCopied] = useState(false);

    const copy = () => navigator.clipboard?.writeText(trackingId).then(() => setCopied(true), () => {});

    return (
        <Modal isOpen onClose={onClose} title="Booking confirmed">
            <p className="text-sm text-body">Keep this tracking number to follow or reschedule your parcel.</p>
            <p className="mt-3 break-all rounded-lg bg-soft px-3 py-2 font-mono text-sm text-ink">{trackingId}</p>
            {email && (
                <p className="mt-3 text-sm text-body">
                    {email.sent
                        ? `We emailed the tracking link to ${email.address}.`
                        : "We couldn't email the tracking link, so please share it yourself."}
                </p>
            )}
            <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button type="button" className="btn-secondary" onClick={copy}>{copied ? "Copied" : "Copy number"}</button>
                <Link href={`/tracking/${trackingId}`} className="btn-primary">Track parcel</Link>
            </div>
        </Modal>
    );
}
