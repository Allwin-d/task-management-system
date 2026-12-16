import { useState } from 'react';
import { Calendar, MoreVertical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Task, TaskStatus, UserRole } from '../../types';
import {
  formatDate,
  formatTaskId,
  getInitials,
  priorityBadgeClass,
  priorityLabels,
} from '../../utils/format';
import { cn } from '../../utils/cn';

type Props = {
  task: Task;
  role: UserRole;
  displayIndex?: number;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  onStatusChange?: (task: Task, status: TaskStatus) => void;
};

export function TaskCard({
  task,
  role,
  displayIndex,
  onEdit,
  onDelete,
  onStatusChange,
}: Props) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(`/tasks/${task.id}`)}
          className="text-left"
        >
          <h4 className="text-sm font-semibold text-slate-900">{task.title}</h4>
        </button>
        <div className="relative">
          <button
            type="button"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Task actions"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          {menuOpen ? (
            <div className="absolute right-0 z-10 mt-1 min-w-[160px] rounded-lg border border-slate-100 bg-white py-1 shadow-lg">
              <button
                type="button"
                className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                onClick={() => {
                  setMenuOpen(false);
                  navigate(`/tasks/${task.id}`);
                }}
              >
                View details
              </button>
              {role === 'ADMIN' && onEdit ? (
                <button
                  type="button"
                  className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit(task);
                  }}
                >
                  Edit task
                </button>
              ) : null}
              {onStatusChange ? (
                <>
                  {(['PENDING', 'IN_PROGRESS', 'COMPLETED'] as TaskStatus[]).map((status) => (
                    <button
                      key={status}
                      type="button"
                      className="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                      onClick={() => {
                        setMenuOpen(false);
                        onStatusChange(task, status);
                      }}
                    >
                      Mark {status.replace('_', ' ').toLowerCase()}
                    </button>
                  ))}
                </>
              ) : null}
              {role === 'ADMIN' && onDelete ? (
                <button
                  type="button"
                  className="block w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(task);
                  }}
                >
                  Delete task
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <p className="mt-2 line-clamp-2 text-xs text-slate-500">{task.description}</p>

      <div className="mt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-[10px] font-semibold text-brand-700">
            {getInitials(task.assignedTo.name)}
          </div>
          <span
            className={cn(
              'rounded-full border px-2 py-0.5 text-[10px] font-medium',
              priorityBadgeClass(task.priority)
            )}
          >
            {priorityLabels[task.priority]}
          </span>
        </div>
        <div className="text-right text-[11px] text-slate-500">
          <div className="flex items-center justify-end gap-1">
            <Calendar className="h-3 w-3" />
            {formatDate(task.dueDate)}
          </div>
          <div className="mt-1 font-medium text-slate-400">{formatTaskId(task.id, displayIndex)}</div>
        </div>
      </div>
    </div>
  );
}