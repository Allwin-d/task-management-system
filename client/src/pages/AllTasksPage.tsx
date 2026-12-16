import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/Button';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { TaskTable } from '../components/tasks/TaskTable';
import { TaskFormModal, TaskFormValues } from '../components/tasks/TaskFormModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Loader } from '../components/ui/Loader';
import { EmptyState } from '../components/ui/EmptyState';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
} from '../services/taskService';
import { getErrorMessage } from '../services/api';
import type { Task, TaskListParams } from '../types';

export function AllTasksPage() {
  const queryClient = useQueryClient();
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
    queryKey: ['tasks', 'all', queryFilters],
    queryFn: () => fetchTasks(queryFilters),
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const saveMutation = useMutation({
    mutationFn: async (values: TaskFormValues) => {
      if (editingTask) return updateTask(editingTask.id, values);
      return createTask(values);
    },
    onSuccess: () => {
      toast.success(editingTask ? 'Task updated' : 'Task created');
      setFormOpen(false);
      setEditingTask(null);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-tasks'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: (task: Task) => deleteTask(task.id),
    onSuccess: () => {
      toast.success('Task deleted');
      setDeletingTask(null);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const pagination = tasksQuery.data?.pagination;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Tasks</h1>
          <p className="text-sm text-slate-500">Manage every task across the team.</p>
        </div>
        <Button
          onClick={() => {
            setEditingTask(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Task
        </Button>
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
        <EmptyState title="No tasks found" description="Create a task or adjust your filters." />
      ) : (
        <TaskTable
          tasks={tasksQuery.data.tasks}
          role="ADMIN"
          onEdit={(task) => {
            setEditingTask(task);
            setFormOpen(true);
          }}
          onDelete={(task) => setDeletingTask(task)}
        />
      )}

      {pagination && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-white px-4 py-3 text-sm">
          <span className="text-slate-500">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} tasks)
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

      <TaskFormModal
        open={formOpen}
        task={editingTask}
        loading={saveMutation.isPending}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={(values) => saveMutation.mutate(values)}
      />

      <ConfirmDialog
        open={!!deletingTask}
        title="Delete task"
        message={`Delete "${deletingTask?.title}"?`}
        loading={deleteMutation.isPending}
        onClose={() => setDeletingTask(null)}
        onConfirm={() => deletingTask && deleteMutation.mutate(deletingTask)}
      />
    </div>
  );
}