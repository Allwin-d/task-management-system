import { useEffect, type ReactNode } from 'react';
import { fetchMe } from '../services/authService';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { logout, setInitialized, setUser } from '../store/authSlice';
import { Loader } from './ui/Loader';

export function AuthBootstrap({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const initialized = useAppSelector((state) => state.auth.initialized);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      if (!token) {
        dispatch(setInitialized(true));
        return;
      }

      try {
        const user = await fetchMe();
        if (active) dispatch(setUser(user));
      } catch {
        if (active) dispatch(logout());
      } finally {
        if (active) dispatch(setInitialized(true));
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, [dispatch, token]);

  if (!initialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <Loader label="Loading application..." />
      </div>
    );
  }

  return children;
}