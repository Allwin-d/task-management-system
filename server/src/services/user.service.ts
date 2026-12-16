import { prisma } from '../config/prisma';
import { hashPassword } from '../utils/password';
import { AppError } from '../middleware/errorHandler';

export async function listTeamMembers() {
  const users = await prisma.user.findMany({
    where: { role: 'MEMBER' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { tasks: true } },
    },
    orderBy: { name: 'asc' },
  });

  return users.map(({ _count, ...user }) => ({
    ...user,
    assignedTaskCount: _count.tasks,
  }));
}

export async function createTeamMember(data: { name: string; email: string; password: string }) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw new AppError('A user with this email already exists', 409);
  }

  const passwordHash = await hashPassword(data.password);

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: passwordHash,
      role: 'MEMBER',
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { tasks: true } },
    },
  });

  const { _count, ...safe } = user;
  return { ...safe, assignedTaskCount: _count.tasks };
}