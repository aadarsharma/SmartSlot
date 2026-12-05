export const STATUS_LABELS = {
    Pending: 'Pending',
    OrderPlaced: 'Order placed',
    Shipped: 'Shipped',
    InTransit: 'In transit',
    ReachedToNearestOffice: 'At nearest office',
    OutForDelivery: 'Out for delivery',
    Delivered: 'Delivered',
    Cancelled: 'Cancelled',
};

// Order of the delivery journey. Cancelled is not a step.
export const STATUS_STEPS = Object.keys(STATUS_LABELS).filter((status) => status !== 'Cancelled');

export const FINISHED_STATUSES = ['Delivered', 'Cancelled'];

// The delivery slot cannot be changed in these states.
export const LOCKED_STATUSES = ['OutForDelivery', ...FINISHED_STATUSES];

export const formatDate = (value) =>
    new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const formatDateTime = (value) =>
    new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
