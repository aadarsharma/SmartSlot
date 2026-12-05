import SlotLoad from '@/models/SlotLoad';
import { DELIVERY_SLOTS, hasStarted, isBookableDate } from '@/lib/timeSlots';

export const slotCapacity = () => Number.parseInt(process.env.SLOT_CAPACITY, 10) || 10;

const key = (date, slot) => `${date}|${slot}`;

export const isOpenWindow = (date, slot) =>
    DELIVERY_SLOTS.includes(slot) && isBookableDate(date) && !hasStarted(date, slot);

// Takes one place in a window. Returns false if it is full.
export async function reserveSlot(date, slot) {
    // When the window is full the filter matches nothing, so the upsert collides
    // with the existing _id. That makes check-and-take a single atomic step.
    const take = () => SlotLoad.updateOne(
        { _id: key(date, slot), count: { $lt: slotCapacity() } },
        { $inc: { count: 1 } },
        { upsert: true },
    );
    try {
        await take();
        return true;
    } catch (error) {
        if (error.code !== 11000) throw error;
        // Either full, or another request created the counter first. Try once more.
        const retry = await SlotLoad.updateOne(
            { _id: key(date, slot), count: { $lt: slotCapacity() } },
            { $inc: { count: 1 } },
        );
        return retry.modifiedCount === 1;
    }
}

// Older bookings have no delivery date and never took a place.
export async function releaseSlot(date, slot) {
    if (!date) return;
    await SlotLoad.updateOne({ _id: key(date, slot), count: { $gt: 0 } }, { $inc: { count: -1 } });
}

export async function availability(date) {
    const loads = await SlotLoad.find({ _id: { $in: DELIVERY_SLOTS.map((slot) => key(date, slot)) } });
    return DELIVERY_SLOTS.map((slot) => {
        const taken = loads.find((load) => load._id === key(date, slot))?.count ?? 0;
        const remaining = hasStarted(date, slot) ? 0 : Math.max(slotCapacity() - taken, 0);
        return { slot, remaining };
    });
}
