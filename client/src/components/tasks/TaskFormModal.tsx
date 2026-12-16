import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { fetchTeamMembers } from '../../services/userService';
import type { Task, TaskPriority, TaskStatus } from '../../types';
import { toInputDate } from '../../utils/format';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  assignedToId: z.string().min(1, 'Assignee is required'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']),
  dueDate: z.string().min(1, 'Due date is required'),
});

export type TaskFormValues = z.infer<typeof schema>;

type Props = {
  open: boolean;
  task?: Task | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => void;
};

export function TaskFormModal({ open, task, loading, onClose, onSubmit }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      assignedToId: '',
      priority: 'MEDIUM',
      status: 'PENDING',
      dueDate: toInputDate(),
    },
  });

  const membersQuery = useQuery({
    queryKey: ['team-members'],
    queryFn: fetchTeamMembers,
    enabled: open,
  });

  useEffect(() => {
    if (!open) return;
    if (task) {
      reset({
        title: task.title,
        description: task.description,
        assignedToId: task.assignedToId,
        priority: task.priority as TaskPriority,
        status: task.status as TaskStatus,
        dueDate: toInputDate(task.dueDate),
      });
    } else {
      reset({
        title: '',
        description: '',
        assignedToId: membersQuery.data?.[0]?.id || '',
        priority: 'MEDIUM',
        status: 'PENDING',
        dueDate: toInputDate(),
      });
    }
  }, [open, task, reset, membersQuery.data]);

  return (
    <Modal
      open={open}
      title={task ? 'Edit Task' : 'Create Task'}
      onClose={onClose}
      size="lg"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} disabled={loading}>
            {loading ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
          </Button>
        </div>
      }
    >
      <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
        <div className="md:col-span-2">
          <Input label="Task title" required {...register('title')} error={errors.title?.message} />
        </div>
        <div className="md:col-span-2">
          <Textarea
            label="Description"
            required
            {...register('description')}
            error={errors.description?.message}
          />
        </div>
        <Select
          label="Assigned to"
          required
          {...register('assignedToId')}
          error={errors.assignedToId?.message}
        >
          <option value="">Select team member</option>
          {membersQuery.data?.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </Select>
        <Select label="Priority" required {...register('priority')} error={errors.priority?.message}>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </Select>
        <Select label="Status" required {...register('status')} error={errors.status?.message}>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
        </Select>
        <Input
          label="Due date"
          type="date"
          required
          {...register('dueDate')}
          error={errors.dueDate?.message}
        />
      </form>
    </Modal>
  );
}