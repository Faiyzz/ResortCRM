import type { ReactNode } from 'react';
import type { Permission } from '@crm/types';
import { hasAllPermissions, hasAnyPermission } from '@crm/types';
import { useAuthStore } from '@/store/auth-store';

export function usePermission() {
  const user = useAuthStore((s) => s.user);
  return {
    role: user?.role,
    can: (...permissions: Permission[]) =>
      !!user && hasAllPermissions(user.role, permissions),
    canAny: (...permissions: Permission[]) =>
      !!user && hasAnyPermission(user.role, permissions),
  };
}

export function Can({
  permission,
  anyOf,
  children,
  fallback = null,
}: {
  permission?: Permission | Permission[];
  anyOf?: Permission[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { can, canAny } = usePermission();
  const allowed = anyOf
    ? canAny(...anyOf)
    : permission
      ? can(...(Array.isArray(permission) ? permission : [permission]))
      : false;
  return <>{allowed ? children : fallback}</>;
}
