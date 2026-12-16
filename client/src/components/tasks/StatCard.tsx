import { LucideIcon } from 'lucide-react';
import { Skeleton } from '../ui/Skeleton';

type Props = {
  label: string;
  value: number;
  icon: LucideIcon;
  iconClassName: string;
  loading?: boolean;
};

export function StatCard({ label, value, icon: Icon, iconClassName, loading }: Props) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          {loading ? (
            <Skeleton className="mt-2 h-8 w-16" />
          ) : (
            <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
          )}
        </div>
        <div className={iconClassName}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}