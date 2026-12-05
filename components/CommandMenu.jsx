"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toggleTheme } from "@/components/ThemeToggle";
import { getSavedBookings } from "@/lib/savedBookings";

export const OPEN_EVENT = "smartslot:command-menu";

// Quick navigation, opened with Cmd+K / Ctrl+K.
export default function CommandMenu() {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [index, setIndex] = useState(0);
    const [saved, setSaved] = useState([]);

    useEffect(() => {
        const show = () => {
            setSaved(getSavedBookings().slice(0, 3));
            setQuery("");
            setIndex(0);
            setOpen(true);
        };
        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                show();
            } else if (e.key === "Escape") {
                setOpen(false);
            }
        };
        window.addEventListener("keydown", onKey);
        window.addEventListener(OPEN_EVENT, show);
        return () => {
            window.removeEventListener("keydown", onKey);
            window.removeEventListener(OPEN_EVENT, show);
        };
    }, []);

    if (!open) return null;

    const go = (href) => () => router.push(href);
    const commands = [
        { label: "Send a parcel", run: go("/booking") },
        { label: "My deliveries", run: go("/manage") },
        { label: "Track a parcel", run: go("/tracking") },
        { label: "Operations dashboard", run: go("/ops") },
        { label: "Home", run: go("/") },
        { label: "Switch theme", run: toggleTheme },
        ...saved.map((id) => ({ label: `Open parcel ${id}`, run: go(`/tracking/${encodeURIComponent(id)}`) })),
    ];
    const text = query.trim();
    const matches = commands.filter((c) => c.label.toLowerCase().includes(text.toLowerCase()));
    if (text.length >= 8 && !text.includes(" ")) {
        matches.push({ label: `Track number ${text}`, run: go(`/tracking/${encodeURIComponent(text)}`) });
    }

    const choose = (command) => {
        if (!command) return;
        setOpen(false);
        command.run();
    };
    const onInputKey = (e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const step = e.key === "ArrowDown" ? 1 : -1;
            setIndex((i) => (i + step + matches.length) % (matches.length || 1));
        } else if (e.key === "Enter") {
            e.preventDefault();
            choose(matches[index]);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[12vh]">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <div role="dialog" aria-modal="true" aria-label="Command menu" className="relative w-full max-w-lg animate-rise overflow-hidden rounded-3xl border border-line bg-surface shadow-float">
                <input autoFocus value={query} onKeyDown={onInputKey}
                    onChange={(e) => { setQuery(e.target.value); setIndex(0); }}
                    placeholder="Type a command or paste a tracking number" aria-label="Command"
                    className="w-full border-b border-line bg-transparent px-5 py-4 text-ink placeholder:text-muted focus:outline-none" />
                <ul className="max-h-72 overflow-y-auto p-2">
                    {matches.map((command, i) => (
                        <li key={command.label}>
                            <button type="button" onClick={() => choose(command)} onMouseEnter={() => setIndex(i)}
                                className={`w-full truncate rounded-xl px-3 py-2.5 text-left text-sm ${i === index ? "bg-soft text-ink" : "text-body"}`}>
                                {command.label}
                            </button>
                        </li>
                    ))}
                    {!matches.length && <li className="px-3 py-4 text-sm text-muted">No matching command.</li>}
                </ul>
            </div>
        </div>
    );
}
