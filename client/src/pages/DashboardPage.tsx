import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, Clock3, ListChecks, PlayCircle, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/Button';
import { StatCard } from '../components/tasks/StatCard';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { TaskFormModal, TaskFormValues } from '../components/tasks/TaskFormModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Loader } from '../components/ui/Loader';
import { useAppSelector } from '../hooks/useAppDispatch';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { fetchDashboardStats } from '../services/dashboardService';
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
  updateTaskStatus,
} from '../services/taskService';
import { getErrorMessage } from '../services/api';
import type { Task, TaskListParams, TaskStatus } from '../types';

export function DashboardPage() {
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.role === 'ADMIN';
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState<TaskListParams>({
    sortBy: 'dueDate',
    sortOrder: 'asc',
    limit: 100,
    page: 1,
  });
  const debouncedSearch = useDebouncedValue(filters.search || '');

  const queryFilters = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [filters, debouncedSearch]
  );

  const statsQuery = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: fetchDashboardStats,
  });

  const tasksQuery = useQuery({
    queryKey: ['dashboard-tasks', queryFilters],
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
      queryClient.invalidateQueries({ queryKey: ['dashboard-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: (task: Task) => deleteTask(task.id),
    onSuccess: () => {
      toast.success('Task deleted');
      setDeletingTask(null);
      queryClient.invalidateQueries({ queryKey: ['dashboard-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const statusMutation = useMutation({
    mutationFn: ({ task, status }: { task: Task; status: TaskStatus }) =>
      updateTaskStatus(task.id, status),
    onSuccess: () => {
      toast.success('Status updated');
      queryClient.invalidateQueries({ queryKey: ['dashboard-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const stats = statsQuery.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Task Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track, manage and collaborate on tasks efficiently
          </p>
        </div>
        {isAdmin ? (
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            New Task
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Tasks"
          value={stats?.total ?? 0}
          icon={ListChecks}
          iconClassName="rounded-lg bg-blue-50 p-2 text-blue-600"
          loading={statsQuery.isLoading}
        />
        <StatCard
          label="Pending"
          value={stats?.pending ?? 0}
          icon={Clock3}
          iconClassName="rounded-lg bg-orange-50 p-2 text-orange-600"
          loading={statsQuery.isLoading}
        />
        <StatCard
          label="In Progress"
          value={stats?.inProgress ?? 0}
          icon={PlayCircle}
          iconClassName="rounded-lg bg-violet-50 p-2 text-violet-600"
          loading={statsQuery.isLoading}
        />
        <StatCard
          label="Completed"
          value={stats?.completed ?? 0}
          icon={CheckCircle2}
          iconClassName="rounded-lg bg-green-50 p-2 text-green-600"
          loading={statsQuery.isLoading}
        />
        <StatCard
          label="High Priority"
          value={stats?.highPriority ?? 0}
          icon={AlertCircle}
          iconClassName="rounded-lg bg-red-50 p-2 text-red-600"
          loading={statsQuery.isLoading}
        />
      </div>

      {statsQuery.isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Failed to load dashboard statistics. {getErrorMessage(statsQuery.error)}
        </div>
      ) : null}

      <TaskFilters
        filters={filters}
        onChange={setFilters}
        onRefresh={() => {
          void statsQuery.refetch();
          void tasksQuery.refetch();
        }}
        refreshing={tasksQuery.isFetching || statsQuery.isFetching}
      />

      {tasksQuery.isLoading ? (
        <Loader label="Loading task board..." />
      ) : tasksQuery.isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Failed to load tasks. {getErrorMessage(tasksQuery.error)}
        </div>
      ) : (
        <KanbanBoard
          tasks={tasksQuery.data?.tasks || []}
          role={user!.role}
          onEdit={
            isAdmin
              ? (task) => {
                  setEditingTask(task);
                  setFormOpen(true);
                }
              : undefined
          }
          onDelete={isAdmin ? (task) => setDeletingTask(task) : undefined}
          onStatusChange={(task, status) => statusMutation.mutate({ task, status })}
        />
      )}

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
        message={`Are you sure you want to delete "${deletingTask?.title}"? This action cannot be undone.`}
        loading={deleteMutation.isPending}
        onClose={() => setDeletingTask(null)}
        onConfirm={() => deletingTask && deleteMutation.mutate(deletingTask)}
      />
    </div>
  );
}