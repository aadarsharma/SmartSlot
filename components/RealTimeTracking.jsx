'use client';
import Image from 'next/image';
export default function RealTimeTracking() {
    return (
        <div className=" grid justify-items-stretch shadow-md p-6  bg-indigo-100">
      <h3 className=" flex flex-row font-bold m-2 text-black text-3xl justify-self-end">Real-Time Tracking</h3>
    <div className="flex flex-row ">
    <div className="bg-blue-100 p-4 m-2 ">
              <Image className='rounded-lg h-auto' src="/images/realtimeTracking.jpg" alt="Real-time tracking" width={400} height={300} />
        </div>
        <div className="w-3/4 h-full m-2">
              <h3 className="text-black  text-xl mt-4"> This project focuses on enhancing the efficiency of India Post&apos;s delivery system through AI-driven technology, addressing the challenge of missed deliveries when recipients are unavailable during standard delivery hours (10 AM - 5 PM). Missed deliveries lead to significant inconvenience for both recipients and postal workers, resulting in unnecessary delays, additional costs, and a reduced overall customer experience.<br></br>

To tackle these issues, the solution introduces a dynamic system that empowers both senders and recipients to customize and adjust delivery time slots, offering greater flexibility to accommodate individual schedules. This system allows recipients to specify their preferred delivery windows, thereby minimizing the likelihood of missed deliveries. The convenience of this feature ensures that packages are delivered at the most suitable time for each recipient, enhancing customer satisfaction.</h3>
        </div>
    </div>
    </div>
    );
  }
