"use client";

import { useEffect } from "react";

export default function Modal({ isOpen, onClose, title, children }) {
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60" onClick={onClose} />
            <div role="dialog" aria-modal="true" aria-label={title} className="card relative z-10 max-h-full w-full max-w-lg overflow-y-auto">
                <div className="mb-4 flex items-start justify-between gap-4">
                    <h2 className="text-lg font-semibold">{title}</h2>
                    <button type="button" aria-label="Close dialog" className="text-2xl leading-none text-slate-400 hover:text-slate-700" onClick={onClose}>
                        &times;
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}
