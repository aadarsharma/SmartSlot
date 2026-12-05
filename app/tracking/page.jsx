"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const TrackingPage = () => {
  const router = useRouter();
  const [trackingNumber, setTrackingNumber] = useState("");

  // Support links of the form /tracking?trackingNumber=...
  useEffect(() => {
    const fromQuery = new URLSearchParams(window.location.search).get("trackingNumber");
    if (fromQuery) {
      router.replace(`/tracking/${encodeURIComponent(fromQuery)}`);
    }
  }, [router]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = trackingNumber.trim();
    if (value) {
      router.push(`/tracking/${encodeURIComponent(value)}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-8 max-w-6xl mx-auto">
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-gray-700 mb-4">Track Your Order</h2>
          <form onSubmit={handleSubmit} className="flex">
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="Enter Tracking Number"
              required
              className="w-full p-2 border border-gray-300 rounded-lg text-black"
            />
            <button className="bg-red-600 text-white px-4 py-2 ml-2 rounded-lg">Track</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TrackingPage;
