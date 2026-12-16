import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Loader } from '../components/ui/Loader';
import { EmptyState } from '../components/ui/EmptyState';
import { TaskFormModal, TaskFormValues } from '../components/tasks/TaskFormModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useAppSelector } from '../hooks/useAppDispatch';
import { deleteTask, fetchTask, updateTask, updateTaskStatus } from '../services/taskService';
import { getErrorMessage } from '../services/api';
import {
  formatDate,
  formatTaskId,
  priorityBadgeClass,
  priorityLabels,
  statusBadgeClass,
  statusLabels,
} from '../utils/format';
import { cn } from '../utils/cn';
import type { TaskStatus } from '../types';
import { useState } from 'react';

export function TaskDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.role === 'ADMIN';
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const taskQuery = useQuery({
    queryKey: ['task', id],
    queryFn: () => fetchTask(id!),
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (values: TaskFormValues) => updateTask(id!, values),
    onSuccess: () => {
      toast.success('Task updated');
      setEditOpen(false);
      queryClient.invalidateQueries({ queryKey: ['task', id] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const statusMutation = useMutation({
    mutationFn: (status: TaskStatus) => updateTaskStatus(id!, status),
    onSuccess: () => {
      toast.success('Status updated');
      queryClient.invalidateQueries({ queryKey: ['task', id] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteTask(id!),
    onSuccess: () => {
      toast.success('Task deleted');
      navigate('/all-tasks');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (taskQuery.isLoading) return <Loader />;
  if (taskQuery.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {getErrorMessage(taskQuery.error)}
      </div>
    );
  }

  const task = taskQuery.data;
  if (!task) {
    return <EmptyState title="Task not found" />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button
        type="button"
        className="text-sm font-medium text-brand-700 hover:underline"
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {formatTaskId(task.id)}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{task.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{task.description}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium',
                priorityBadgeClass(task.priority)
              )}
            >
              {priorityLabels[task.priority]}
            </span>
            <span
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium',
                statusBadgeClass(task.status)
              )}
            >
              {statusLabels[task.status]}
            </span>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase text-slate-400">Assigned to</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">{task.assignedTo.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-400">Due date</dt>
            <dd className="mt-1 text-sm text-slate-900">{formatDate(task.dueDate)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-400">Created</dt>
            <dd className="mt-1 text-sm text-slate-900">{formatDate(task.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-400">Last updated</dt>
            <dd className="mt-1 text-sm text-slate-900">{formatDate(task.updatedAt)}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-end">
          <div className="w-full max-w-xs">
            <Select
              label="Status"
              value={task.status}
              onChange={(e) => statusMutation.mutate(e.target.value as TaskStatus)}
              disabled={statusMutation.isPending}
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </Select>
          </div>
          <div className="flex flex-wrap gap-2 sm:ml-auto">
            {isAdmin ? (
              <>
                <Button variant="secondary" onClick={() => setEditOpen(true)}>
                  Edit task
                </Button>
                <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                  Delete task
                </Button>
              </>
            ) : null}
          </div>
        </div>
      </div>

      <TaskFormModal
        open={editOpen}
        task={task}
        loading={updateMutation.isPending}
        onClose={() => setEditOpen(false)}
        onSubmit={(values) => updateMutation.mutate(values)}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete task"
        message={`Delete "${task.title}"?`}
        loading={deleteMutation.isPending}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}