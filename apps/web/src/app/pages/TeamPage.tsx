import { useQuery } from '@tanstack/react-query';
import { ROLE_LABELS } from '@crm/types';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { usersApi } from '@/services/domain.api';
import styles from './list.module.css';

export function TeamPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.list({ page: 1, limit: 50 }),
  });

  if (isLoading) return <Spinner label="Loading team…" />;
  if (error) return <p className={styles.error}>Failed to load team.</p>;

  const items = data?.items ?? [];

  return (
    <div className={`pageEnter ${styles.page}`}>
      <header className={styles.header}>
        <div>
          <h1>Team</h1>
          <p>Role-ranked staff with property assignment.</p>
        </div>
      </header>

      {items.length === 0 ? (
        <EmptyState title="No teammates visible" />
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody className="stagger">
              {items.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>
                      {u.firstName} {u.lastName}
                    </strong>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <Badge tone="lagoon">{ROLE_LABELS[u.role]}</Badge>
                  </td>
                  <td>
                    <Badge tone={u.isActive ? 'success' : 'danger'}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
