import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { TaskTable } from '../components/tasks/TaskTable';
import { Loader } from '../components/ui/Loader';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { fetchTasks } from '../services/taskService';
import { getErrorMessage } from '../services/api';
import type { TaskListParams } from '../types';
import { useAppSelector } from '../hooks/useAppDispatch';

export function MyTasksPage() {
  const user = useAppSelector((state) => state.auth.user);
  const [filters, setFilters] = useState<TaskListParams>({
    sortBy: 'dueDate',
    sortOrder: 'asc',
    page: 1,
    limit: 10,
  });
  const debouncedSearch = useDebouncedValue(filters.search || '');
  const queryFilters = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [filters, debouncedSearch]
  );

  const tasksQuery = useQuery({
    queryKey: ['tasks', 'my', queryFilters],
    queryFn: () => fetchTasks(queryFilters),
  });

  const pagination = tasksQuery.data?.pagination;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
        <p className="text-sm text-slate-500">Tasks assigned to you, {user?.name}.</p>
      </div>

      <TaskFilters
        filters={filters}
        onChange={setFilters}
        onRefresh={() => tasksQuery.refetch()}
        refreshing={tasksQuery.isFetching}
      />

      {tasksQuery.isLoading ? (
        <Loader />
      ) : tasksQuery.isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {getErrorMessage(tasksQuery.error)}
        </div>
      ) : !tasksQuery.data?.tasks.length ? (
        <EmptyState title="No assigned tasks" description="You have no tasks matching these filters." />
      ) : (
        <TaskTable tasks={tasksQuery.data.tasks} role="MEMBER" />
      )}

      {pagination && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-white px-4 py-3 text-sm">
          <span className="text-slate-500">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) - 1 }))}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) + 1 }))}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}