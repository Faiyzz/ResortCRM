import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { GUEST_TIERS, PERMISSIONS, type GuestTier } from '@crm/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { Can } from '@/hooks/use-permission';
import { guestsApi } from '@/services/domain.api';
import styles from './list.module.css';

const tierTone = {
  STANDARD: 'neutral',
  PREFERRED: 'lagoon',
  VIP: 'brass',
} as const;

export function GuestsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    tier: GUEST_TIERS.STANDARD as GuestTier,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['guests', search],
    queryFn: () => guestsApi.list({ search, page: 1, limit: 50 }),
  });

  const createMut = useMutation({
    mutationFn: guestsApi.create,
    onSuccess: async () => {
      setShowForm(false);
      setForm({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        tier: GUEST_TIERS.STANDARD,
      });
      await qc.invalidateQueries({ queryKey: ['guests'] });
    },
  });

  const guests = data?.items ?? [];
  const empty = useMemo(() => !isLoading && guests.length === 0, [isLoading, guests.length]);

  return (
    <div className={`pageEnter ${styles.page}`}>
      <header className={styles.header}>
        <div>
          <h1>Guests</h1>
          <p>Profiles, loyalty tiers, and stay history anchors.</p>
        </div>
        <Can permission={PERMISSIONS.GUESTS_WRITE}>
          <Button onClick={() => setShowForm((v) => !v)}>
            {showForm ? 'Close' : 'New guest'}
          </Button>
        </Can>
      </header>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Input
            label="Search"
            name="search"
            placeholder="Name, email, phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {showForm ? (
        <form
          className={styles.panel}
          onSubmit={(e) => {
            e.preventDefault();
            createMut.mutate(form);
          }}
        >
          <div className={styles.formGrid}>
            <Input
              label="First name"
              name="firstName"
              value={form.firstName}
              onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
              required
            />
            <Input
              label="Last name"
              name="lastName"
              value={form.lastName}
              onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
              required
            />
            <Input
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required
            />
            <Input
              label="Phone"
              name="phone"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              required
            />
          </div>
          <label>
            <span className={styles.muted}>Tier</span>
            <select
              value={form.tier}
              onChange={(e) => setForm((f) => ({ ...f, tier: e.target.value as GuestTier }))}
              style={{ display: 'block', marginTop: 8, minHeight: 42, width: '100%' }}
            >
              {Object.values(GUEST_TIERS).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" isLoading={createMut.isPending}>
            Save guest
          </Button>
        </form>
      ) : null}

      {isLoading ? <Spinner /> : null}
      {error ? <p className={styles.error}>Failed to load guests.</p> : null}
      {empty ? (
        <EmptyState title="No guests found" description="Adjust search or add a new profile." />
      ) : null}

      {!empty && !isLoading ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Guest</th>
                <th>Contact</th>
                <th>Tier</th>
                <th>Stays</th>
                <th>LTV</th>
              </tr>
            </thead>
            <tbody className="stagger">
              {guests.map((g) => (
                <tr key={g.id}>
                  <td>
                    <strong>
                      {g.firstName} {g.lastName}
                    </strong>
                    <div className={styles.muted}>{g.nationality || '—'}</div>
                  </td>
                  <td>
                    <div>{g.email}</div>
                    <div className={styles.muted}>{g.phone}</div>
                  </td>
                  <td>
                    <Badge tone={tierTone[g.tier]}>{g.tier}</Badge>
                  </td>
                  <td>{g.totalStays}</td>
                  <td>
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: 'USD',
                      maximumFractionDigits: 0,
                    }).format(g.lifetimeValue)}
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
