'use client';
import Image from 'next/image';
import { getSavedBookings } from '@/lib/savedBookings';
import { shareBooking } from '@/lib/shareLinks';

export default function DeliveryTimeSlot() {
  // Shares the most recent booking made in this browser, or the booking page if there is none.
  const share = (channel) => shareBooking(channel, getSavedBookings()[0]);

  return (
    <div className="bg-indigo-100 p-5 shadow-md rounded-lg justify-center">
      <h2 className="text-2xl font-lexend text-black font-bold">Delivery Time Slot Selection</h2>
      <div className="bg-blue-100 p-2 rounded-lg mr-5">
        <Image src="/images/calender.png" alt="Calendar" width={300} height={0} />
      </div>
      <div className="flex flex-wrap gap-3 justify-center mt-2">
        <button onClick={() => share('sms')} className="bg-red-600 w-40 text-white px-4 py-2 rounded font-bold">
          Share via SMS
        </button>
        <button onClick={() => share('email')} className="bg-red-600 w-40 text-white px-4 rounded font-bold">
          Share via Email
        </button>
      </div>
    </div>
  );
}
