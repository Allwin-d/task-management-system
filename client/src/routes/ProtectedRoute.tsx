import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../hooks/useAppDispatch';
import { Loader } from '../components/ui/Loader';
import type { UserRole } from '../types';

type Props = {
  roles?: UserRole[];
};

export function ProtectedRoute({ roles }: Props) {
  const { user, token, initialized } = useAppSelector((state) => state.auth);

  if (!initialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <Loader label="Checking session..." />
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}