import { z } from 'zod';

const priorityEnum = z.enum(['LOW', 'MEDIUM', 'HIGH']);
const statusEnum = z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']);

function startOfTodayUtc(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

const dueDateSchema = z
  .string()
  .min(1, 'Due date is required')
  .refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid due date')
  .transform((val) => new Date(val))
  .refine((date) => date >= startOfTodayUtc(), 'Due date cannot be earlier than today');

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().min(1, 'Description is required'),
  assignedToId: z.string().min(1, 'Assignee is required'),
  priority: priorityEnum,
  status: statusEnum.optional().default('PENDING'),
  dueDate: dueDateSchema,
});

export const updateTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200).optional(),
  description: z.string().min(1, 'Description is required').optional(),
  assignedToId: z.string().min(1).optional(),
  priority: priorityEnum.optional(),
  status: statusEnum.optional(),
  dueDate: z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid due date')
    .transform((val) => new Date(val))
    .refine((date) => date >= startOfTodayUtc(), 'Due date cannot be earlier than today')
    .optional(),
});

export const updateTaskStatusSchema = z.object({
  status: statusEnum,
});

export const taskListQuerySchema = z.object({
  search: z.string().optional(),
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  sortBy: z.enum(['createdAt', 'dueDate']).optional().default('dueDate'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
  page: z.coerce.number().int().optional(),
  limit: z.coerce.number().int().optional(),
});