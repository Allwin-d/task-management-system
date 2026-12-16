import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Button } from '../components/ui/Button';

type Props = {
  crumbs?: string[];
};

export function AppLayout({ crumbs }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface text-slate-900">
      <div className="flex min-h-screen">
        <div
          className={`fixed inset-y-0 left-0 z-40 transform transition md:static md:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <Sidebar />
        </div>
        {sidebarOpen ? (
          <div
            className="fixed inset-0 z-30 bg-slate-900/30 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-3 md:hidden">
            <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <span className="text-sm font-semibold">Task Management</span>
          </div>
          <Topbar crumbs={crumbs} />
          <main className="flex-1 overflow-auto p-4 md:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}