import { Priority, Prisma, Role, TaskStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';

const taskInclude = {
  assignedTo: {
    select: { id: true, name: true, email: true, role: true },
  },
};

export type TaskListQuery = {
  search?: string;
  status?: TaskStatus;
  priority?: Priority;
  sortBy: 'createdAt' | 'dueDate';
  sortOrder: 'asc' | 'desc';
  page: number;
  limit: number;
};

function normalizePagination(page: number, limit: number) {
  const safePage = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
  const safeLimit =
    Number.isFinite(limit) && limit >= 1 ? Math.min(100, Math.floor(limit)) : 10;
  return { page: safePage, limit: safeLimit };
}

function buildWhere(
  userId: string,
  role: Role,
  query: Pick<TaskListQuery, 'search' | 'status' | 'priority'>
): Prisma.TaskWhereInput {
  const where: Prisma.TaskWhereInput = {};

  if (role === 'MEMBER') {
    where.assignedToId = userId;
  }

  if (query.status) {
    where.status = query.status;
  }
  if (query.priority) {
    where.priority = query.priority;
  }
  if (query.search?.trim()) {
    where.title = { contains: query.search.trim(), mode: 'insensitive' };
  }

  return where;
}

export async function listTasks(userId: string, role: Role, rawQuery: TaskListQuery) {
  const { page, limit } = normalizePagination(rawQuery.page, rawQuery.limit);
  const where = buildWhere(userId, role, rawQuery);

  const orderBy: Prisma.TaskOrderByWithRelationInput = {
    [rawQuery.sortBy]: rawQuery.sortOrder,
  };

  const [total, tasks] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.findMany({
      where,
      include: taskInclude,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  return {
    tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

export async function getTaskById(taskId: string, userId: string, role: Role) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: taskInclude,
  });

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  if (role === 'MEMBER' && task.assignedToId !== userId) {
    throw new AppError('Task not found', 404);
  }

  return task;
}

async function assertAssigneeExists(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('Assigned user does not exist', 400);
  }
  if (user.role !== 'MEMBER') {
    throw new AppError('Tasks can only be assigned to team members', 400);
  }
  return user;
}

export async function createTask(data: {
  title: string;
  description: string;
  assignedToId: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: Date;
}) {
  await assertAssigneeExists(data.assignedToId);

  return prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      assignedToId: data.assignedToId,
      priority: data.priority,
      status: data.status,
      dueDate: data.dueDate,
    },
    include: taskInclude,
  });
}

export async function updateTask(
  taskId: string,
  data: Partial<{
    title: string;
    description: string;
    assignedToId: string;
    priority: Priority;
    status: TaskStatus;
    dueDate: Date;
  }>
) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    throw new AppError('Task not found', 404);
  }

  if (data.assignedToId) {
    await assertAssigneeExists(data.assignedToId);
  }

  return prisma.task.update({
    where: { id: taskId },
    data,
    include: taskInclude,
  });
}

export async function deleteTask(taskId: string) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    throw new AppError('Task not found', 404);
  }
  await prisma.task.delete({ where: { id: taskId } });
}

export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus,
  userId: string,
  role: Role
) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  if (role === 'MEMBER' && task.assignedToId !== userId) {
    throw new AppError('You do not have permission to update this task', 403);
  }

  return prisma.task.update({
    where: { id: taskId },
    data: { status },
    include: taskInclude,
  });
}