import { STATUS_LABELS } from '@/lib/status';

const COLORS = {
    Delivered: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    Cancelled: 'bg-soft text-body',
    Pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
};

export default function StatusBadge({ status }) {
    return (
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${COLORS[status] || 'bg-sky-500/15 text-sky-700 dark:text-sky-300'}`}>
            {STATUS_LABELS[status] || status}
        </span>
    );
}
