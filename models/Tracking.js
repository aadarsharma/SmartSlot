import mongoose from 'mongoose';

const trackingSchema = new mongoose.Schema({
    bookingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: true,
    },
    trackingNumber: {
        type: String,
        required: true,
        unique: true,
    },
    status: {
        type: String,
        enum: ['Pending', 'OrderPlaced', 'Shipped', 'InTransit', 'ReachedToNearestOffice', 'OutForDelivery', 'Delivered', 'Cancelled'],
        default: 'Pending',
    },
    updates: [
        {
            location: {
                type: String,
                required: true,
            },
            timestamp: {
                type: Date,
                default: Date.now,
            },
            description: {
                type: String,
                required: true,
            },
        },
    ],
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Tracking = mongoose.models.Tracking || mongoose.model('Tracking', trackingSchema);

export default Tracking;
