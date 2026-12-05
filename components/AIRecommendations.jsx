'use client';
import Image from 'next/image';

const AIRecommendations = () => {
  return (
    <div className=" grid justify-items-stretch shadow-md p-6  bg-indigo-100">
      <h3 className=" flex flex-row font-bold m-2 text-black text-3xl justify-self-left">AI Recommendations</h3>
    <div className="flex flex-row ">
        <div className="w-3/4 h-full m-2">
              <h3 className="text-black  text-xl mt-4"> The project presents an innovative solution aimed at optimizing delivery scheduling for India Post by leveraging AI-driven technology.The heart of this system lies in its AI-based customization, where both senders and recipients can select and adjust their preferred delivery times. The system sends notifications to recipients via WhatsApp or SMS, prompting them to confirm or modify the time slot. Recipients are allowed to update this preference multiple times if needed, offering flexibility in case of changing plans. Additionally, the AI component predicts the best possible delivery times based on factors such as traffic, weather, and previous delivery data, ensuring deliveries are made when the recipient is most likely to be available. The system also supports geotagging of delivery addresses to ensure accuracy, minimizing the chances of delivery errors.</h3>
        </div>
        <div className="bg-blue-100 p-4 m-2 ">
              <Image className='rounded-lg h-auto' src="/images/airecommendation.jpg" alt="AI recommendation" width={400} height={300} />
        </div>
    </div>
    </div>
  );
}
export default AIRecommendations
