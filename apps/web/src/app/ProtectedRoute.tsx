import { Navigate, Outlet } from 'react-router-dom';
import type { Permission } from '@crm/types';
import { Spinner } from '@/components/ui/Spinner';
import { usePermission } from '@/hooks/use-permission';
import { useAuthStore } from '@/store/auth-store';

export function ProtectedRoute({ permission }: { permission?: Permission }) {
  const bootstrapped = useAuthStore((s) => s.bootstrapped);
  const user = useAuthStore((s) => s.user);
  const { can } = usePermission();

  if (!bootstrapped) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <Spinner label="Preparing session…" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (permission && !can(permission)) return <Navigate to="/" replace />;

  return <Outlet />;
}
