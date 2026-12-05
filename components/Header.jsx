"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FaBars, FaSearch, FaTimes } from "react-icons/fa";
import { OPEN_EVENT } from "@/components/CommandMenu";
import ThemeToggle from "@/components/ThemeToggle";

const LINKS = [
  { href: "/manage", label: "My Deliveries" },
  { href: "/tracking", label: "Track" },
  { href: "/ops", label: "Operations" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const links = LINKS.map(({ href, label }) => {
    const active = pathname.startsWith(href);
    return (
      <Link key={href} href={href} aria-current={active ? "page" : undefined}
        className={`rounded-full px-3 py-2 text-sm ${active ? "bg-soft font-semibold text-ink" : "text-body hover:text-ink"}`}>
        {label}
      </Link>
    );
  });

  return (
    <header className="print:hidden sticky top-0 z-40 border-b border-line bg-page/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
        <Link href="/" aria-label="SmartSlot home" className="flex items-center gap-2.5">
          <Image src="/icon.svg" alt="" width={30} height={30} className="rounded-[7px] dark:ring-1 dark:ring-white/20" />
          <span className="text-xl font-semibold tracking-[-0.04em] text-ink">smartslot</span>
        </Link>
        <div className="flex items-center gap-2">
          <nav className="hidden gap-1 md:flex">{links}</nav>
          <button type="button" aria-label="Open command menu" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
            className="flex h-9 items-center gap-2 rounded-full bg-soft px-3 text-xs text-muted hover:text-ink">
            <FaSearch aria-hidden /><kbd className="hidden font-sans lg:inline">⌘K</kbd>
          </button>
          <ThemeToggle />
          <Link href="/booking" className="btn-primary hidden !py-2 sm:inline-flex">Send a parcel</Link>
          <button type="button" className="p-2 text-ink md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="flex flex-col gap-1 border-t border-line px-5 py-3 md:hidden">
          <Link href="/booking" className="rounded-full px-3 py-2 text-sm text-body sm:hidden">Send a parcel</Link>
          {links}
        </nav>
      )}
    </header>
  );
}
