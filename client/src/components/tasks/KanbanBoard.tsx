import type { Task, TaskStatus, UserRole } from '../../types';
import { TaskCard } from './TaskCard';
import { EmptyState } from '../ui/EmptyState';
import { cn } from '../../utils/cn';

const columns: { key: TaskStatus; title: string; headerClass: string; dotClass: string }[] = [
  {
    key: 'PENDING',
    title: 'Pending',
    headerClass: 'text-orange-700',
    dotClass: 'bg-orange-500',
  },
  {
    key: 'IN_PROGRESS',
    title: 'In Progress',
    headerClass: 'text-blue-700',
    dotClass: 'bg-blue-500',
  },
  {
    key: 'COMPLETED',
    title: 'Completed',
    headerClass: 'text-green-700',
    dotClass: 'bg-green-500',
  },
];

type Props = {
  tasks: Task[];
  role: UserRole;
  loading?: boolean;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  onStatusChange?: (task: Task, status: TaskStatus) => void;
};

export function KanbanBoard({ tasks, role, onEdit, onDelete, onStatusChange }: Props) {
  if (!tasks.length) {
    return <EmptyState title="No tasks found" description="Try adjusting your search or filters." />;
  }

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      {columns.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.key);
        return (
          <section
            key={column.key}
            className="rounded-xl border border-slate-100 bg-slate-50/60 p-4"
          >
            <header className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={cn('h-2.5 w-2.5 rounded-full', column.dotClass)} />
                <h3 className={cn('text-sm font-semibold', column.headerClass)}>{column.title}</h3>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600 shadow-sm">
                {columnTasks.length}
              </span>
            </header>
            <div className="space-y-3">
              {columnTasks.length ? (
                columnTasks.map((task, index) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    role={role}
                    displayIndex={index + 1}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                  />
                ))
              ) : (
                <EmptyState title={`No ${column.title.toLowerCase()} tasks`} />
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}