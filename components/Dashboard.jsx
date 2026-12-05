"use client"

import Link from "next/link";

export default function Dashboard() {
  return (
    <div className="shadow-md p-6 rounded-lg bg-indigo-100 h-fit">
      <h3 className="mb-4 text-black text-2xl font-bold">Dashboard</h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-100 p-5 rounded-md">
          <h3 className="text-black font-bold font-lexend">Send Parcel</h3>
          <p className="text-black font-lexend ">Choose delivery time slots and manage your bookings.</p>
          <Link href="/booking" className="block text-center bg-red-600 text-white py-2 px-4 mt-2 rounded w-full font-bold hover:bg-red-700">
            Book Now
          </Link>
        </div>
        <div className="bg-gray-100 p-4 rounded">
          <h3 className="text-black font-bold font-lexend">Manage Bookings</h3>
          <p className="text-black font-lexend">View and manage your past bookings.</p>
          <Link href="/manage" className="block text-center bg-red-600 text-white py-2 px-4 mt-2 rounded w-full font-bold hover:bg-red-700">
            Manage
          </Link>
        </div>
        <div className="bg-gray-100 p-4 rounded">
          <h3 className="text-black font-bold font-lexend">Share Time Slot</h3>
          <p className="text-black font-lexend">Share chosen time slots via SMS or email.</p>
          <Link href="/manage" className="block text-center bg-red-600 text-white py-2 px-4 mt-2 rounded font-lexend w-full font-bold hover:bg-red-700">
            Share
          </Link>
        </div>
        <div className="bg-gray-100 p-4 rounded">
          <h3 className="text-black font-bold font-lexend">Notifications</h3>
          <p className="text-black font-lexend">Get updates if a recipient changes the delivery slot.</p>
          <Link href="/manage" className="block text-center bg-red-600 text-white py-2 px-4 mt-2 rounded font-lexend w-full font-bold hover:bg-red-700">
            View Notifications
          </Link>
        </div>
      </div>
    </div>
  );
}
