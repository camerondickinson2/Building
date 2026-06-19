import type { IndustryStatus } from '../types';

const config: Record<IndustryStatus, { label: string; classes: string }> = {
  active: { label: 'Active', classes: 'bg-emerald-100 text-emerald-700' },
  invited: { label: 'Invited', classes: 'bg-blue-100 text-blue-700' },
  pending: { label: 'Pending', classes: 'bg-amber-100 text-amber-700' },
  inactive: { label: 'Inactive', classes: 'bg-gray-100 text-gray-500' },
};

export default function StatusBadge({ status }: { status: IndustryStatus }) {
  const { label, classes } = config[status] ?? config.inactive;
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${classes}`}>{label}</span>
  );
}
