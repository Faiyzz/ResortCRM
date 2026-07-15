import { useQuery } from '@tanstack/react-query';
import { ROLE_LABELS } from '@crm/types';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { dashboardApi } from '@/services/domain.api';
import { useAuthStore } from '@/store/auth-store';
import styles from './DashboardPage.module.css';

function money(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: dashboardApi.summary,
  });

  if (isLoading) return <Spinner label="Loading overview…" />;
  if (error || !data) return <p className={styles.error}>Unable to load dashboard.</p>;

  const metrics = [
    { label: 'Arrivals today', value: String(data.arrivalsToday) },
    { label: 'Departures today', value: String(data.departuresToday) },
    { label: 'In house', value: String(data.inHouse) },
    { label: 'Open leads', value: String(data.openLeads) },
    { label: 'Occupancy signal', value: `${data.occupancyPercent}%` },
    { label: 'Booked revenue', value: money(data.revenueMonth) },
  ];

  return (
    <div className={`pageEnter ${styles.page}`}>
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>Good day, {user?.firstName}</p>
          <h1>Operations overview</h1>
        </div>
        <Badge tone="lagoon">{user ? ROLE_LABELS[user.role] : ''}</Badge>
      </header>

      <section className={`stagger ${styles.metrics}`} aria-label="Key metrics">
        {metrics.map((m) => (
          <article key={m.label} className={styles.metric}>
            <span>{m.label}</span>
            <strong>{m.value}</strong>
          </article>
        ))}
      </section>

      <section className={styles.activity}>
        <div className={styles.activityHead}>
          <h2>Recent activity</h2>
          <p>Live signal across guests, stays, and pipeline.</p>
        </div>
        <ul className={styles.feed}>
          {data.recentActivity.map((a) => (
            <li key={a.id}>
              <div>
                <strong>{a.message}</strong>
                <span>{new Date(a.createdAt).toLocaleString()}</span>
              </div>
              <Badge tone="brass">{a.type.replaceAll('_', ' ')}</Badge>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
