'use client'

import { useRouter } from 'next/navigation'
import React from 'react';

const SuccessModal = ({ isOpen, onClose, trackingId }) => {

    const router = useRouter();

    if (!isOpen) return null;

    const handleTrackClick = () => {
        // Navigate to the tracking page
        router.push(`/tracking/${trackingId}`);
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white p-6 rounded-lg shadow-md w-11/12 max-w-md absolute">
                <h3 className="text-lg font-bold mb-4">Booking Successful!</h3>
                <p className="mb-4">Your booking was created successfully. You can track your booking using the link below:</p>

                {/* Show ID */}
                <div className="mb-4">
                    <span className="font-bold">Tracking ID:</span> {trackingId}
                </div>
                <div className="flex justify-center items-center mb-4">
                    <button
                        onClick={handleTrackClick}
                        className="bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-blue-400 transition duration-200"
                    >
                        Track your booking
                    </button>
                </div>
                <button
                    onClick={() => onClose()}

                    className="bg-gray-200  px-4 py-2 rounded-full hover:bg-red-100  transition duration-200  absolute top-4 right-4"
                >
                    X
                </button>
            </div>
        </div>
    );
};

export default SuccessModal;
