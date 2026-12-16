import { NavLink } from 'react-router-dom';
import {
  CheckSquare,
  LayoutDashboard,
  ListTodo,
  Settings,
  Users,
} from 'lucide-react';
import logo from '../assets/eitb-logo-horizontal.png';
import { cn } from '../utils/cn';
import { useAppSelector } from '../hooks/useAppDispatch';
import { Button } from '../components/ui/Button';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
    isActive
      ? 'bg-brand-50 text-brand-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  );

export function Sidebar() {
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.role === 'ADMIN';

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-5">
      <div className="px-1">
        <div className="rounded-lg bg-black px-2.5 py-2">
          <img
            src={logo}
            alt="Elephant in the Boardroom — We Dance to a Digital Pulse"
            className="h-9 w-full object-contain object-left"
          />
        </div>
      </div>

      <nav className="mt-8 space-y-1">
        <NavLink to="/dashboard" className={linkClass}>
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
        </NavLink>
        <NavLink to="/my-tasks" className={linkClass}>
          <CheckSquare className="h-4 w-4" />
          My Tasks
        </NavLink>
        {isAdmin ? (
          <>
            <NavLink to="/all-tasks" className={linkClass}>
              <ListTodo className="h-4 w-4" />
              All Tasks
            </NavLink>
            <NavLink to="/team-members" className={linkClass}>
              <Users className="h-4 w-4" />
              Team Members
            </NavLink>
          </>
        ) : null}
        <NavLink to="/settings" className={linkClass}>
          <Settings className="h-4 w-4" />
          Settings
        </NavLink>
      </nav>

      <div className="mt-auto rounded-xl border border-slate-100 bg-slate-50 p-4">
        <h4 className="text-sm font-semibold text-slate-800">Need help?</h4>
        <p className="mt-1 text-xs text-slate-500">Contact support for task workflow assistance.</p>
        <Button variant="secondary" size="sm" className="mt-3 w-full">
          Get Support
        </Button>
      </div>
    </aside>
  );
}