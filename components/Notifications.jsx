'use client'
import React from "react";

export default function Notifications()  {
  return (
    <div className="bg-yellow-400 text-black  z-50 overflow-hidden mt-4 rounded-lg shadow-md">
      <div className="animate-marquee whitespace-nowrap">
        <span className="inline-block py-2 px-4">
          🚨 Important Update: Stay tuned for the latest news and updates. 🚨
        </span>
      </div>
    </div>
  );
};
