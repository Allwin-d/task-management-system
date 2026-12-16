export type UserRole = 'ADMIN' | 'MEMBER';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
};

export type TaskUser = Pick<User, 'id' | 'name' | 'email' | 'role'>;

export type Task = {
  id: string;
  title: string;
  description: string;
  assignedToId: string;
  assignedTo: TaskUser;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
};

export type DashboardStats = {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  highPriority: number;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type TaskListResponse = {
  tasks: Task[];
  pagination: Pagination;
};

export type TeamMember = User & {
  assignedTaskCount: number;
};

export type ApiSuccess<T> = {
  success: true;
  data: T;
  message?: string;
};

export type ApiError = {
  success: false;
  message: string;
  errors?: { field?: string; message: string }[];
};

export type TaskListParams = {
  search?: string;
  status?: TaskStatus | '';
  priority?: TaskPriority | '';
  sortBy?: 'createdAt' | 'dueDate';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
};