import { PrismaClient, Priority, TaskStatus } from '@prisma/client';
import { hashPassword } from '../src/utils/password';

const prisma = new PrismaClient();

function addDays(days: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
}

async function main() {
  await prisma.task.deleteMany();
  await prisma.user.deleteMany();

  const adminPassword = await hashPassword('Admin@123');
  const memberPassword = await hashPassword('Member@123');

  const admin = await prisma.user.create({
    data: {
      name: 'Karthik Sharma',
      email: 'admin@eitb.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  const members = await Promise.all([
    prisma.user.create({
      data: {
        name: 'Alice Johnson',
        email: 'alice@eitb.com',
        password: memberPassword,
        role: 'MEMBER',
      },
    }),
    prisma.user.create({
      data: {
        name: 'Bob Williams',
        email: 'bob@eitb.com',
        password: memberPassword,
        role: 'MEMBER',
      },
    }),
    prisma.user.create({
      data: {
        name: 'Carol Davis',
        email: 'carol@eitb.com',
        password: memberPassword,
        role: 'MEMBER',
      },
    }),
    prisma.user.create({
      data: {
        name: 'David Miller',
        email: 'david@eitb.com',
        password: memberPassword,
        role: 'MEMBER',
      },
    }),
  ]);

  const tasksData: {
    title: string;
    description: string;
    assignedToId: string;
    priority: Priority;
    status: TaskStatus;
    dueDate: Date;
  }[] = [
    {
      title: 'Initialize project repository',
      description: 'Set up monorepo structure with client and server folders.',
      assignedToId: members[0].id,
      priority: 'HIGH',
      status: 'COMPLETED',
      dueDate: addDays(-2),
    },
    {
      title: 'Design task UI',
      description: 'Create dashboard layout and Kanban board based on reference design.',
      assignedToId: members[1].id,
      priority: 'HIGH',
      status: 'COMPLETED',
      dueDate: addDays(1),
    },
    {
      title: 'Set up database schema',
      description: 'Define Prisma models, migrations and seed data for users and tasks.',
      assignedToId: members[2].id,
      priority: 'HIGH',
      status: 'COMPLETED',
      dueDate: addDays(2),
    },
    {
      title: 'Build dashboard overview',
      description: 'Implement statistics cards and fetch counts from the dashboard API.',
      assignedToId: members[0].id,
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      dueDate: addDays(5),
    },
    {
      title: 'Validate task permissions',
      description: 'Ensure role-based restrictions are enforced on all task endpoints.',
      assignedToId: members[1].id,
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      dueDate: addDays(4),
    },
    {
      title: 'Implement authentication flow',
      description: 'JWT login, protected routes and token refresh handling on the client.',
      assignedToId: members[2].id,
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      dueDate: addDays(7),
    },
    {
      title: 'Write API integration tests',
      description: 'Cover search, filter, pagination and authorization edge cases.',
      assignedToId: members[3].id,
      priority: 'LOW',
      status: 'PENDING',
      dueDate: addDays(10),
    },
    {
      title: 'Prepare deployment docs',
      description: 'Document environment variables and local setup in README.',
      assignedToId: members[3].id,
      priority: 'LOW',
      status: 'PENDING',
      dueDate: addDays(12),
    },
    {
      title: 'Review pull requests',
      description: 'Code review for frontend components and API changes.',
      assignedToId: admin.id,
      priority: 'MEDIUM',
      status: 'PENDING',
      dueDate: addDays(3),
    },
  ];

  // Admin should not be assignee for new tasks in production rules — fix last task to member
  tasksData[8].assignedToId = members[0].id;

  await prisma.task.createMany({ data: tasksData });

  console.log('Seed completed.');
  console.log('Admin: admin@eitb.com / Admin@123');
  console.log('Members: *@eitb.com / Member@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });