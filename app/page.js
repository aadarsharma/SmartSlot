"use client"

import DeliveryTimeSlot from "@/components/DeliveryTimeSlot";
import RealTimeTracking from "@/components/RealTimeTracking";
import Dashboard from "@/components/Dashboard";
import AIRecommendations from "@/components/AIRecommendations";
import Notifications from "@/components/Notifications";

export default function Home() {
  return (
    <div className="bg-gray-100 min-h-screen">
      <main className="container mx-auto p-4">
        {/* First section: Dashboard and DeliveryTimeSlot */}
        <div className="flex flex-wrap gap-4 justify-between">
          <div className="flex-1 ">
            <Dashboard />
            <Notifications />
          </div>
          <div className="">
            <DeliveryTimeSlot />
          </div>
        </div>
        {/* Second section: AIRecommendations and RealTimeTracking */}
        <div className="flex flex-wrap flex-col gap-4 mt-4 justify-between w-full">
          <div className="flex-1 min-w-[300px]">
            <AIRecommendations />
          </div>
          <div className="flex-1 min-w-[300px]">
            <RealTimeTracking />
          </div>
        </div>
      </main>
    </div>
  );
}
