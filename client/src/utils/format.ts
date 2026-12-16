import type { TaskPriority, TaskStatus } from '../types';

export function formatTaskId(id: string, index?: number) {
  if (typeof index === 'number') {
    return `#T-${String(index).padStart(3, '0')}`;
  }
  return `#${id.slice(-6).toUpperCase()}`;
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

export function getInitials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export const statusLabels: Record<TaskStatus, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};

export const priorityLabels: Record<TaskPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
};

export function statusBadgeClass(status: TaskStatus) {
  switch (status) {
    case 'PENDING':
      return 'bg-orange-50 text-orange-700 border-orange-200';
    case 'IN_PROGRESS':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'COMPLETED':
      return 'bg-green-50 text-green-700 border-green-200';
    default:
      return 'bg-slate-50 text-slate-700';
  }
}

export function priorityBadgeClass(priority: TaskPriority) {
  switch (priority) {
    case 'HIGH':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'MEDIUM':
      return 'bg-orange-50 text-orange-700 border-orange-200';
    case 'LOW':
      return 'bg-green-50 text-green-700 border-green-200';
    default:
      return 'bg-slate-50 text-slate-700';
  }
}

export function toInputDate(value?: string) {
  if (!value) {
    const d = new Date();
    return d.toISOString().split('T')[0];
  }
  return new Date(value).toISOString().split('T')[0];
}