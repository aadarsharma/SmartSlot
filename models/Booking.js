import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
    senderName: {
        type: String,
        required: true,
    },
    senderPhone: {
        type: String,
        required: true,
    },
    senderPincode: {
        type: String,
        required: true,
    },
    recipientName: {
        type: String,
        required: true,
    },
    recipientPhone: {
        type: String,
        required: true,
    },
    recipientEmail: {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 254,
        // A single plain address: no lists or display names.
        match: /^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"()]+$/,
    },
    recipientPincode: {
        type: String,
        required: true,
    },
    pickupAddress: {
        type: String,
        required: true,
    },
    deliveryAddress: {
        type: String,
        required: true,
    },
    parcelWeight: {
        type: Number,
        required: true,
    },
    deliveryTime: {
        type: String,
        required: true,
    },
    // YYYY-MM-DD in Indian time. Absent on older bookings.
    deliveryDate: String,
    dropPreference: {
        type: String,
        enum: ['handover', 'neighbour', 'security', 'door'],
        default: 'handover',
    },
    deliveryNote: { type: String, trim: true, maxlength: 200 },
    pickupLocation: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
    },
    deliveryLocation: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
    },
    pickupDateTime: {
        date: { type: Date, required: true }, // Using Date type for date
        timeSlot: { type: String, required: true }, // Assuming timeSlot is a string
    },
}, { timestamps: true });

const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);

export default Booking;
