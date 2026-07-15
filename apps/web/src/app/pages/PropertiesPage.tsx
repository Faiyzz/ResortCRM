import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { propertiesApi } from '@/services/domain.api';
import styles from './list.module.css';

const statusTone = {
  ACTIVE: 'success',
  SEASONAL: 'brass',
  MAINTENANCE: 'warning',
} as const;

export function PropertiesPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['properties'],
    queryFn: () => propertiesApi.list({ page: 1, limit: 50 }),
  });

  if (isLoading) return <Spinner label="Loading properties…" />;
  if (error) return <p className={styles.error}>Failed to load properties.</p>;

  const items = data?.items ?? [];

  return (
    <div className={`pageEnter ${styles.page}`}>
      <header className={styles.header}>
        <div>
          <h1>Properties</h1>
          <p>Resorts and lodges under the Harbor network.</p>
        </div>
      </header>

      {items.length === 0 ? (
        <EmptyState title="No properties" description="Your role may be scoped elsewhere." />
      ) : (
        <div className={`stagger ${styles.propertyGrid}`}>
          {items.map((p) => (
            <article key={p.id} className={styles.property}>
              <div className={styles.metaRow}>
                <Badge tone="neutral">{p.code}</Badge>
                <Badge tone={statusTone[p.status]}>{p.status}</Badge>
              </div>
              <h2>{p.name}</h2>
              <p>{p.description}</p>
              <div className={styles.metaRow}>
                <span className={styles.muted}>{p.location}</span>
                <strong>{p.unitCount} units</strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
