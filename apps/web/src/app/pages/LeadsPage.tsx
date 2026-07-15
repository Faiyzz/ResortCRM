import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LEAD_STAGES, PERMISSIONS, type Lead, type LeadStage } from '@crm/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { Can } from '@/hooks/use-permission';
import { leadsApi } from '@/services/domain.api';
import styles from './list.module.css';

const PIPELINE: LeadStage[] = [
  LEAD_STAGES.NEW,
  LEAD_STAGES.CONTACTED,
  LEAD_STAGES.QUALIFIED,
  LEAD_STAGES.PROPOSAL,
  LEAD_STAGES.WON,
  LEAD_STAGES.LOST,
];

export function LeadsPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    contactName: '',
    contactEmail: '',
    estimatedValue: 5000,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['leads'],
    queryFn: () => leadsApi.list({ page: 1, limit: 100 }),
  });

  const createMut = useMutation({
    mutationFn: leadsApi.create,
    onSuccess: async () => {
      setShowForm(false);
      setForm({ title: '', contactName: '', contactEmail: '', estimatedValue: 5000 });
      await qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });

  const moveMut = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: LeadStage }) =>
      leadsApi.update(id, { stage }),
    onSuccess: async () => qc.invalidateQueries({ queryKey: ['leads'] }),
  });

  const grouped = useMemo(() => {
    const map = Object.fromEntries(PIPELINE.map((s) => [s, [] as Lead[]])) as Record<
      LeadStage,
      Lead[]
    >;
    for (const lead of data?.items ?? []) {
      map[lead.stage]?.push(lead);
    }
    return map;
  }, [data]);

  if (isLoading) return <Spinner label="Loading pipeline…" />;
  if (error) return <p className={styles.error}>Failed to load leads.</p>;

  return (
    <div className={`pageEnter ${styles.page}`}>
      <header className={styles.header}>
        <div>
          <h1>Leads</h1>
          <p>Group bookings, events, and wholesale interest.</p>
        </div>
        <Can permission={PERMISSIONS.LEADS_WRITE}>
          <Button onClick={() => setShowForm((v) => !v)}>
            {showForm ? 'Close' : 'New lead'}
          </Button>
        </Can>
      </header>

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
              label="Title"
              name="title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
            />
            <Input
              label="Contact name"
              name="contactName"
              value={form.contactName}
              onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
              required
            />
            <Input
              label="Contact email"
              name="contactEmail"
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))}
              required
            />
            <Input
              label="Estimated value"
              name="estimatedValue"
              type="number"
              value={form.estimatedValue}
              onChange={(e) =>
                setForm((f) => ({ ...f, estimatedValue: Number(e.target.value) || 0 }))
              }
            />
          </div>
          <Button type="submit" isLoading={createMut.isPending}>
            Add to pipeline
          </Button>
        </form>
      ) : null}

      {(data?.items.length ?? 0) === 0 ? (
        <EmptyState title="Pipeline is empty" description="Create a lead to start the board." />
      ) : (
        <div className={`stagger ${styles.kanban}`}>
          {PIPELINE.map((stage) => (
            <section key={stage} className={styles.column}>
              <h3>
                <span>{stage}</span>
                <Badge tone="neutral">{grouped[stage].length}</Badge>
              </h3>
              {grouped[stage].map((lead) => (
                <article key={lead.id} className={styles.card}>
                  <strong>{lead.title}</strong>
                  <p>
                    {lead.contactName} ·{' '}
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: 'USD',
                      maximumFractionDigits: 0,
                    }).format(lead.estimatedValue)}
                  </p>
                  <Can permission={PERMISSIONS.LEADS_WRITE}>
                    <select
                      value={lead.stage}
                      onChange={(e) =>
                        moveMut.mutate({ id: lead.id, stage: e.target.value as LeadStage })
                      }
                      style={{ minHeight: 34 }}
                    >
                      {PIPELINE.map((s) => (
                        <option key={s} value={s}>
                          Move to {s}
                        </option>
                      ))}
                    </select>
                  </Can>
                </article>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
