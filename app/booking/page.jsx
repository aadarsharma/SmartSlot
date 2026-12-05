"use client";

import { useState } from "react";
import axios from "axios";
import { DELIVERY_SLOTS } from "@/lib/timeSlots";
import { saveBooking } from "@/lib/savedBookings";

import dynamic from 'next/dynamic';

const LocationModal = dynamic(() => import('@/components/LocationModal'), { ssr: false });
const DateTimePicker = dynamic(() => import('@/components/DateTimePicker'), { ssr: false });
const SuccessModal = dynamic(() => import('@/components/SuccessModal'), { ssr: false });
const Loading = dynamic(() => import('@/components/Loading'), { ssr: false });

const center = { lat: 28.6139, lng: 77.209 };

const SendParcel = () => {
  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [senderPincode, setSenderPincode] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [recipientPincode, setRecipientPincode] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [parcelWeight, setParcelWeight] = useState("");
  const [deliveryTime, setDeliveryTime] = useState(DELIVERY_SLOTS[0]);
  const [pickupLocation, setPickupLocation] = useState(center);
  const [deliveryLocation, setDeliveryLocation] = useState(center);
  const [isPickupModalOpen, setPickupModalOpen] = useState(false);
  const [isDeliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const [pickupDateTime, setPickupDateTime] = useState({ date: "", timeSlot: "" });

  const [isLoading, setIsLoading] = useState(false);

  // Success modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [trackingId, setTrackingId] = useState(null);

  const handleDateTimeChange = ({ date, timeSlot }) => {
    setPickupDateTime({ date, timeSlot });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !senderName ||
      !senderPhone ||
      !senderPincode ||
      !recipientName ||
      !recipientPhone ||
      !recipientPincode ||
      !pickupAddress ||
      !deliveryAddress ||
      !parcelWeight ||
      !pickupDateTime.date ||
      !pickupDateTime.timeSlot
    ) {
      alert("Please fill in all the fields.");
      return;
    }

    setIsLoading(true);
    handleBooking();
  };

  // Booking Call request

  const handleBooking = async () => {
    try {
      const data = {
        senderName,
        senderPhone,
        senderPincode,
        recipientName,
        recipientPhone,
        recipientPincode,
        pickupAddress,
        deliveryAddress,
        parcelWeight,
        deliveryTime,
        pickupLocation,
        deliveryLocation,
        pickupDateTime,
      };

      const response = await axios.post("/api/booking", data);
      const trackingID = response.data.tracking.trackingNumber;
      saveBooking(trackingID);
      setTrackingId(trackingID);
      setIsModalOpen(true);
    } catch (error) {
      console.error("Error booking parcel:", error);
      alert("Error booking parcel. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // validate address
  const handleAddressValidation = async (address) => {

    try {

      if (!address || address.length < 3) {
        alert("Please enter a valid address.");
        return;
      }
      if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
        console.error("Google Maps API Key not found.");
        return
      }

      const response = await axios.get(`https://maps.googleapis.com/maps/api/geocode/json`, {
        params: {
          address: address,
          key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
        },
      });

      if (response.data.results.length > 0) {
        const { lat, lng } = response.data.results[0].geometry.location;

        return { lat, lng }; // Return the coordinates
      } else {
        console.warn("Address not found");
      }
    } catch (error) {
      console.error("Error fetching geocode data: ", error);
    }
  };

  const handlePickupValidation = async () => {
    const location = await handleAddressValidation(pickupAddress);
    if (location) {
      setPickupLocation(location); // Set the pickup location with coordinates
      setPickupModalOpen(true); // Open the pickup modal
    }
  };

  const handleDeliveryValidation = async () => {
    const location = await handleAddressValidation(deliveryAddress);
    if (location) {
      setDeliveryLocation(location); // Set the delivery location with coordinates
      setDeliveryModalOpen(true); // Open the delivery modal
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50 text-gray-600">
      <div className="w-full max-w-5xl p-8 bg-white rounded-lg shadow-xl">
        <h2 className="text-3xl font-bold mb-6 text-red-600 text-center">
          Parcel Booking Form
        </h2>
        <form onSubmit={handleSubmit}>

          {/* Sender Information */}
          <h3 className="text-xl font-semibold text-gray-700 mb-4">Sender Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Sender Name</label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Sender Phone</label>
              <input
                type="text"
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Sender Pincode</label>
              <input
                type="text"
                value={senderPincode}
                onChange={(e) => setSenderPincode(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
          </div>
          <hr className="my-6" />

          {/* Recipient Information */}
          <h3 className="text-xl font-semibold text-gray-700 mb-4">Recipient Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Recipient Name</label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Recipient Phone</label>
              <input
                type="text"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Recipient Pincode</label>
              <input
                type="text"
                value={recipientPincode}
                onChange={(e) => setRecipientPincode(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
          </div>
          <hr className="my-6" />
          <h3 className="text-xl font-semibold text-gray-700 mb-4">Address Information</h3>

          {/* Addresses */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">Pickup Address</label>
            <textarea
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              onBlur={handlePickupValidation}

              className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Pickup Location */}
          <div className="mb-4">
            <h3 className=" font-bold text-gray-700">Pickup Location</h3>
            <button
              type="button"
              onClick={() => setPickupModalOpen(true)}
              className="mt-2 border-2 border-red-500  px-4 py-2 rounded-full hover:bg-red-500 hover:text-white transition duration-200 flex"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
              </svg>

              Change Pickup Location
            </button>
            <p className="mt-2 text-gray-600"><strong>

              Coordinates:
            </strong>
              {`${pickupLocation.lat.toFixed(4)}, ${pickupLocation.lng.toFixed(4)}`}</p>
          </div>

          {/* DateTime Picker */}
          <DateTimePicker label="Choose Pickup Date & Time" onChange={handleDateTimeChange} />
          <hr className="my-6" />

          {/* Delivery Address */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">Delivery Address</label>
            <textarea
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              onBlur={handleDeliveryValidation}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Delivery Location */}
          <div className="mb-4">
            <h3 className=" font-bold text-gray-700">Delivery Location</h3>
            <button
              type="button"
              onClick={() => setDeliveryModalOpen(true)}
              className="mt-2 border-2 border-red-500  px-4 py-2 rounded-full hover:bg-red-500 hover:text-white transition duration-200 flex"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
              </svg>

              Change Delivery Location
            </button>
            <p className="mt-2 text-gray-600">
              <strong>

                Coordinates:
              </strong>
              {`${deliveryLocation.lat.toFixed(4)}, ${deliveryLocation.lng.toFixed(4)}`}
            </p>
          </div>

          {/* Delivery Time */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">Delivery Time</label>
            <select
              value={deliveryTime}
              onChange={(e) => setDeliveryTime(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              {DELIVERY_SLOTS.map((slot) => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
          </div>

          {/* Parcel Information */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">Parcel Weight (kg)</label>
            <input
              type="number"
              value={parcelWeight}
              onChange={(e) => setParcelWeight(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-center">

            {
              isLoading ?
                <Loading /> :

                <button
                  type="submit"
                  className="bg-red-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-red-700 transition duration-300"
                >
                  Submit
                </button>
            }
          </div>
        </form>
      </div>

      {/* Pickup Modal */}
      <LocationModal
        isOpen={isPickupModalOpen}
        onClose={(loc) => {
          if (loc) {
            setPickupLocation(loc); // Only set location if a valid location is provided
          }
          setPickupModalOpen(false); // Always close the modal
        }}
        location={pickupLocation}
        setLocation={setPickupLocation}
      />

      {/* Delivery Modal */}
      <LocationModal
        isOpen={isDeliveryModalOpen}
        onClose={(loc) => {
          if (loc) {
            setDeliveryLocation(loc); // Only set location if a valid location is provided
          }
          setDeliveryModalOpen(false); // Always close the modal
        }}
        location={deliveryLocation}
        setLocation={setDeliveryLocation}
      />

      {/* Success Modal */}
      <SuccessModal
        isOpen={isModalOpen}
        trackingId={trackingId}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}

export default SendParcel;
