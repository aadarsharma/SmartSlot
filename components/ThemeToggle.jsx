"use client";

import { FaMoon, FaSun } from "react-icons/fa";

export function toggleTheme() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
        localStorage.setItem("smartslot:theme", dark ? "dark" : "light");
    } catch {
        // The choice just won't be remembered.
    }
}

export default function ThemeToggle() {
    return (
        <button type="button" onClick={toggleTheme} aria-label="Switch between light and dark theme"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-soft text-ink hover:bg-line">
            <FaMoon className="dark:hidden" aria-hidden />
            <FaSun className="hidden dark:block" aria-hidden />
        </button>
    );
}
