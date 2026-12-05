"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FaBars, FaTimes } from "react-icons/fa";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/booking", label: "Send Parcel" },
  { href: "/manage", label: "My Deliveries" },
  { href: "/tracking", label: "Track" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const links = LINKS.map(({ href, label }) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`rounded-lg px-3 py-2 text-sm font-medium ${active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:text-brand-700"}`}
      >
        {label}
      </Link>
    );
  });

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/icon.svg" alt="" width={32} height={32} />
          <span className="text-xl font-bold text-brand-900">SmartSlot</span>
        </Link>
        <nav className="hidden gap-1 sm:flex">{links}</nav>
        <button
          type="button"
          className="p-2 text-slate-700 sm:hidden"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <FaTimes /> : <FaBars />}
        </button>
      </div>
      {open && <nav className="flex flex-col gap-1 border-t border-slate-100 px-4 py-3 sm:hidden">{links}</nav>}
    </header>
  );
}
