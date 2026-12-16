import { useAppSelector } from '../hooks/useAppDispatch';
import { formatDate, getInitials } from '../utils/format';

export function SettingsPage() {
  const user = useAppSelector((state) => state.auth.user);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">Your account information.</p>
      </div>

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-lg font-semibold text-white">
            {getInitials(user.name)}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{user.name}</h2>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase text-slate-400">Role</dt>
            <dd className="mt-1 text-sm capitalize text-slate-900">{user.role.toLowerCase()}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-400">Member since</dt>
            <dd className="mt-1 text-sm text-slate-900">{formatDate(user.createdAt)}</dd>
          </div>
        </dl>

        <p className="mt-6 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Profile editing is limited in this assessment build. Use your assigned role permissions
          across dashboard, tasks, and team management screens.
        </p>
      </section>
    </div>
  );
}