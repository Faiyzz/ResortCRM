import { NavLink, Outlet } from 'react-router-dom';
import { PERMISSIONS, ROLE_LABELS } from '@crm/types';
import { usePermission } from '@/hooks/use-permission';
import { useAuthStore } from '@/store/auth-store';
import { Button } from '@/components/ui/Button';
import styles from './AppShell.module.css';

const NAV = [
  { to: '/', label: 'Overview', end: true, permission: PERMISSIONS.DASHBOARD_READ },
  { to: '/guests', label: 'Guests', permission: PERMISSIONS.GUESTS_READ },
  { to: '/reservations', label: 'Reservations', permission: PERMISSIONS.RESERVATIONS_READ },
  { to: '/leads', label: 'Leads', permission: PERMISSIONS.LEADS_READ },
  { to: '/properties', label: 'Properties', permission: PERMISSIONS.PROPERTIES_READ },
  { to: '/team', label: 'Team', permission: PERMISSIONS.TEAM_READ },
] as const;

export function AppShell() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { can } = usePermission();

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.mark} aria-hidden />
          <div>
            <strong>Harbor</strong>
            <small>Resort CRM</small>
          </div>
        </div>

        <nav className={styles.nav} aria-label="Primary">
          {NAV.filter((item) => can(item.permission)).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={'end' in item ? item.end : false}
              className={({ isActive }) =>
                [styles.link, isActive ? styles.active : ''].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.sideFoot}>
          <div className={styles.userBlock}>
            <strong>
              {user?.firstName} {user?.lastName}
            </strong>
            <span>{user ? ROLE_LABELS[user.role] : ''}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => void logout()}>
            Sign out
          </Button>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <p className={styles.topHint}>Property operations · guest lifecycle · sales pipeline</p>
        </header>
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
