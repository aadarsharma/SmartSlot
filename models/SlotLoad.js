import mongoose from 'mongoose';

// How many parcels are booked into one delivery window. _id is "date|window".
const slotLoadSchema = new mongoose.Schema({
    _id: String,
    count: { type: Number, default: 0 },
});

export default mongoose.models.SlotLoad || mongoose.model('SlotLoad', slotLoadSchema);
