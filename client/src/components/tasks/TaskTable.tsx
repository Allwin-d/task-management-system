import { useNavigate } from 'react-router-dom';
import type { Task, UserRole } from '../../types';
import {
  formatDate,
  formatTaskId,
  priorityBadgeClass,
  priorityLabels,
  statusBadgeClass,
  statusLabels,
} from '../../utils/format';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

type Props = {
  tasks: Task[];
  role: UserRole;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
};

export function TaskTable({ tasks, role, onEdit, onDelete }: Props) {
  const navigate = useNavigate();

  return (
    <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-card">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3 font-medium">Task</th>
            <th className="px-4 py-3 font-medium">Assignee</th>
            <th className="px-4 py-3 font-medium">Priority</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Due Date</th>
            <th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task, index) => (
            <tr key={task.id} className="border-t border-slate-100">
              <td className="px-4 py-3">
                <button
                  type="button"
                  className="font-medium text-slate-900 hover:text-brand-700"
                  onClick={() => navigate(`/tasks/${task.id}`)}
                >
                  {task.title}
                </button>
                <div className="text-xs text-slate-400">{formatTaskId(task.id, index + 1)}</div>
              </td>
              <td className="px-4 py-3">{task.assignedTo.name}</td>
              <td className="px-4 py-3">
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-xs font-medium',
                    priorityBadgeClass(task.priority)
                  )}
                >
                  {priorityLabels[task.priority]}
                </span>
              </td>
              <td className="px-4 py-3">
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-xs font-medium',
                    statusBadgeClass(task.status)
                  )}
                >
                  {statusLabels[task.status]}
                </span>
              </td>
              <td className="px-4 py-3">{formatDate(task.dueDate)}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={() => navigate(`/tasks/${task.id}`)}>
                    View
                  </Button>
                  {role === 'ADMIN' && onEdit ? (
                    <Button variant="secondary" size="sm" onClick={() => onEdit(task)}>
                      Edit
                    </Button>
                  ) : null}
                  {role === 'ADMIN' && onDelete ? (
                    <Button variant="danger" size="sm" onClick={() => onDelete(task)}>
                      Delete
                    </Button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}