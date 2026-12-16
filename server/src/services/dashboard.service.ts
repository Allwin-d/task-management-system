import { Role } from '@prisma/client';
import { prisma } from '../config/prisma';

export async function getDashboardStats(userId: string, role: Role) {
  const where = role === 'MEMBER' ? { assignedToId: userId } : {};

  const [total, pending, inProgress, completed, highPriority] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.count({ where: { ...where, status: 'PENDING' } }),
    prisma.task.count({ where: { ...where, status: 'IN_PROGRESS' } }),
    prisma.task.count({ where: { ...where, status: 'COMPLETED' } }),
    prisma.task.count({ where: { ...where, priority: 'HIGH' } }),
  ]);

  return {
    total,
    pending,
    inProgress,
    completed,
    highPriority,
  };
}