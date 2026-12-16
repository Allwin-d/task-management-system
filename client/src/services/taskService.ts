import { api } from './api';
import type {
  ApiSuccess,
  Task,
  TaskListParams,
  TaskListResponse,
  TaskPriority,
  TaskStatus,
} from '../types';

function cleanParams(params: TaskListParams) {
  const query: Record<string, string | number> = {};
  if (params.search) query.search = params.search;
  if (params.status) query.status = params.status;
  if (params.priority) query.priority = params.priority;
  if (params.sortBy) query.sortBy = params.sortBy;
  if (params.sortOrder) query.sortOrder = params.sortOrder;
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  return query;
}

export async function fetchTasks(params: TaskListParams = {}) {
  const { data } = await api.get<ApiSuccess<TaskListResponse>>('/tasks', {
    params: cleanParams(params),
  });
  return data.data;
}

export async function fetchTask(id: string) {
  const { data } = await api.get<ApiSuccess<Task>>(`/tasks/${id}`);
  return data.data;
}

export async function createTask(payload: {
  title: string;
  description: string;
  assignedToId: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
}) {
  const { data } = await api.post<ApiSuccess<Task>>('/tasks', payload);
  return data.data;
}

export async function updateTask(
  id: string,
  payload: Partial<{
    title: string;
    description: string;
    assignedToId: string;
    priority: TaskPriority;
    status: TaskStatus;
    dueDate: string;
  }>
) {
  const { data } = await api.put<ApiSuccess<Task>>(`/tasks/${id}`, payload);
  return data.data;
}

export async function deleteTask(id: string) {
  await api.delete(`/tasks/${id}`);
}

export async function updateTaskStatus(id: string, status: TaskStatus) {
  const { data } = await api.patch<ApiSuccess<Task>>(`/tasks/${id}/status`, { status });
  return data.data;
}