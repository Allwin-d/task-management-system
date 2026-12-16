import { RefreshCw, Search } from 'lucide-react';
import type { TaskListParams } from '../../types';
import { Button } from '../ui/Button';

type Props = {
  filters: TaskListParams;
  onChange: (next: TaskListParams) => void;
  onRefresh: () => void;
  refreshing?: boolean;
};

export function TaskFilters({ filters, onChange, onRefresh, refreshing }: Props) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-card lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          placeholder="Search tasks by title..."
          value={filters.search || ''}
          onChange={(e) => onChange({ ...filters, search: e.target.value, page: 1 })}
          className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
      </div>
      <select
        className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        value={filters.status || ''}
        onChange={(e) =>
          onChange({ ...filters, status: e.target.value as TaskListParams['status'], page: 1 })
        }
      >
        <option value="">All Statuses</option>
        <option value="PENDING">Pending</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="COMPLETED">Completed</option>
      </select>
      <select
        className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        value={filters.priority || ''}
        onChange={(e) =>
          onChange({ ...filters, priority: e.target.value as TaskListParams['priority'], page: 1 })
        }
      >
        <option value="">All Priorities</option>
        <option value="HIGH">High</option>
        <option value="MEDIUM">Medium</option>
        <option value="LOW">Low</option>
      </select>
      <select
        className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        value={`${filters.sortBy || 'dueDate'}:${filters.sortOrder || 'asc'}`}
        onChange={(e) => {
          const [sortBy, sortOrder] = e.target.value.split(':') as [
            'createdAt' | 'dueDate',
            'asc' | 'desc',
          ];
          onChange({ ...filters, sortBy, sortOrder, page: 1 });
        }}
      >
        <option value="dueDate:asc">Sort by: Due Date</option>
        <option value="dueDate:desc">Sort by: Due Date (Desc)</option>
        <option value="createdAt:desc">Sort by: Created Date</option>
        <option value="createdAt:asc">Sort by: Created Date (Asc)</option>
      </select>
      <Button
        variant="secondary"
        size="sm"
        onClick={onRefresh}
        disabled={refreshing}
        aria-label="Refresh"
      >
        <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
      </Button>
    </div>
  );
}