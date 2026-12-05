import { STATUS_LABELS } from '@/lib/status';

const COLORS = {
    Delivered: 'bg-emerald-100 text-emerald-800',
    Cancelled: 'bg-slate-200 text-slate-700',
    Pending: 'bg-amber-100 text-amber-800',
};

export default function StatusBadge({ status }) {
    return (
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${COLORS[status] || 'bg-sky-100 text-sky-800'}`}>
            {STATUS_LABELS[status] || status}
        </span>
    );
}
