"use client"

import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-red-600 text-white py-4 px-8 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center">{ }

          <Link href="/">
            <h1 className="font-bold text-2xl font-lexend">✉️  India Post</h1>
          </Link>
        </div>
        <nav className="space-x-6">
          <Link href="/" className="hover:text-gray-200 font-bold">Home</Link>
          <Link href="/manage" className="hover:text-gray-200 font-bold">Manage Delivery</Link>
          <Link href="/booking" className="hover:text-gray-200 font-bold">Send Parcel</Link>
          <Link href="/tracking" className="hover:text-gray-200 font-bold">Tracking</Link>
        </nav>
      </div>
    </header>
  );
}
