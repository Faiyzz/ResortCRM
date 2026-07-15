import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PERMISSIONS, RESERVATION_STATUSES } from '@crm/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { Can, usePermission } from '@/hooks/use-permission';
import { reservationsApi } from '@/services/domain.api';
import styles from './list.module.css';

const statusTone: Record<string, 'neutral' | 'lagoon' | 'success' | 'warning' | 'danger' | 'brass'> = {
  INQUIRY: 'warning',
  CONFIRMED: 'lagoon',
  CHECKED_IN: 'success',
  CHECKED_OUT: 'neutral',
  CANCELLED: 'danger',
};

export function ReservationsPage() {
  const qc = useQueryClient();
  const { can } = usePermission();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['reservations', search, status],
    queryFn: () =>
      reservationsApi.list({
        search,
        status: status || undefined,
        page: 1,
        limit: 100,
      }),
  });

  const checkIn = useMutation({
    mutationFn: reservationsApi.checkIn,
    onSuccess: async () => qc.invalidateQueries({ queryKey: ['reservations'] }),
  });

  const checkOut = useMutation({
    mutationFn: reservationsApi.checkOut,
    onSuccess: async () => qc.invalidateQueries({ queryKey: ['reservations'] }),
  });

  const items = data?.items ?? [];

  return (
    <div className={`pageEnter ${styles.page}`}>
      <header className={styles.header}>
        <div>
          <h1>Reservations</h1>
          <p>Arrivals, in-house stays, and front-desk movement.</p>
        </div>
      </header>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Input
            label="Search"
            name="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Code, unit, notes"
          />
        </div>
        <label>
          <span className={styles.muted}>Status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{ display: 'block', marginTop: 8, minHeight: 42 }}
          >
            <option value="">All</option>
            {Object.values(RESERVATION_STATUSES).map((s) => (
              <option key={s} value={s}>
                {s.replaceAll('_', ' ')}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isLoading ? <Spinner /> : null}
      {error ? <p className={styles.error}>Failed to load reservations.</p> : null}
      {!isLoading && items.length === 0 ? (
        <EmptyState title="No reservations" description="Nothing matches this filter." />
      ) : null}

      {items.length > 0 ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Code</th>
                <th>Stay</th>
                <th>Unit</th>
                <th>Status</th>
                <th>Amount</th>
                <th />
              </tr>
            </thead>
            <tbody className="stagger">
              {items.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong>{r.confirmationCode}</strong>
                    <div className={styles.muted}>
                      {r.adults} adults{r.children ? ` · ${r.children} children` : ''}
                    </div>
                  </td>
                  <td>
                    {r.checkIn} → {r.checkOut}
                  </td>
                  <td>{r.unitLabel}</td>
                  <td>
                    <Badge tone={statusTone[r.status] ?? 'neutral'}>
                      {r.status.replaceAll('_', ' ')}
                    </Badge>
                  </td>
                  <td>
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: r.currency,
                      maximumFractionDigits: 0,
                    }).format(r.totalAmount)}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <Can permission={PERMISSIONS.RESERVATIONS_CHECKIN}>
                        {r.status === RESERVATION_STATUSES.CONFIRMED ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => checkIn.mutate(r.id)}
                            disabled={!can(PERMISSIONS.RESERVATIONS_CHECKIN)}
                          >
                            Check in
                          </Button>
                        ) : null}
                        {r.status === RESERVATION_STATUSES.CHECKED_IN ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => checkOut.mutate(r.id)}
                          >
                            Check out
                          </Button>
                        ) : null}
                      </Can>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
