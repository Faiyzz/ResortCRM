import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ROLE_LABELS, ROLES, type Role } from '@crm/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ApiClientError } from '@/services/api-client';
import { useAuthStore } from '@/store/auth-store';
import styles from './LoginPage.module.css';

const DEMOS: { role: Role; email: string }[] = [
  { role: ROLES.DIRECTOR, email: 'director@resort.local' },
  { role: ROLES.RESORT_MANAGER, email: 'manager@resort.local' },
  { role: ROLES.SALES_MANAGER, email: 'sales@resort.local' },
  { role: ROLES.FRONT_DESK, email: 'frontdesk@resort.local' },
];

export function LoginPage() {
  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);
  const navigate = useNavigate();

  const [email, setEmail] = useState('director@resort.local');
  const [password, setPassword] = useState('Password123!');
  const [error, setError] = useState<string | null>(null);

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to sign in');
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.hero} aria-hidden>
        <div className={styles.heroWash} />
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Resort operations</p>
          <h1>Harbor</h1>
          <p className={styles.lede}>
            One operational spine for guest stays, property rhythm, and revenue conversations.
          </p>
        </div>
      </div>

      <section className={styles.panel}>
        <div className={styles.panelInner}>
          <header className={styles.header}>
            <h2>Sign in</h2>
            <p>Use a demo role or your credentials. Auth hits the live API.</p>
          </header>

          <div className={styles.demos}>
            {DEMOS.map((d) => (
              <button
                key={d.role}
                type="button"
                className={styles.demo}
                onClick={() => {
                  setEmail(d.email);
                  setPassword('Password123!');
                  setError(null);
                }}
              >
                <strong>{ROLE_LABELS[d.role]}</strong>
                <span>{d.email}</span>
              </button>
            ))}
          </div>

          <form className={styles.form} onSubmit={(e) => void onSubmit(e)}>
            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error ? <p className={styles.error}>{error}</p> : null}
            <Button type="submit" isLoading={isLoading}>
              Enter Harbor
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
