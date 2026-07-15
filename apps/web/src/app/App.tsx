import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PERMISSIONS } from '@crm/types';
import { AppShell } from '@/components/features/AppShell';
import { Spinner } from '@/components/ui/Spinner';
import { useAuthStore } from '@/store/auth-store';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginPage } from './pages/LoginPage';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const GuestsPage = lazy(() =>
  import('./pages/GuestsPage').then((m) => ({ default: m.GuestsPage })),
);
const ReservationsPage = lazy(() =>
  import('./pages/ReservationsPage').then((m) => ({ default: m.ReservationsPage })),
);
const LeadsPage = lazy(() =>
  import('./pages/LeadsPage').then((m) => ({ default: m.LeadsPage })),
);
const PropertiesPage = lazy(() =>
  import('./pages/PropertiesPage').then((m) => ({ default: m.PropertiesPage })),
);
const TeamPage = lazy(() =>
  import('./pages/TeamPage').then((m) => ({ default: m.TeamPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Bootstrap() {
  const bootstrap = useAuthStore((s) => s.bootstrap);
  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);
  return null;
}

function PageFallback() {
  return (
    <div style={{ padding: 24 }}>
      <Spinner />
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Bootstrap />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route
                  element={<ProtectedRoute permission={PERMISSIONS.DASHBOARD_READ} />}
                >
                  <Route index element={<DashboardPage />} />
                </Route>
                <Route element={<ProtectedRoute permission={PERMISSIONS.GUESTS_READ} />}>
                  <Route path="guests" element={<GuestsPage />} />
                </Route>
                <Route
                  element={<ProtectedRoute permission={PERMISSIONS.RESERVATIONS_READ} />}
                >
                  <Route path="reservations" element={<ReservationsPage />} />
                </Route>
                <Route element={<ProtectedRoute permission={PERMISSIONS.LEADS_READ} />}>
                  <Route path="leads" element={<LeadsPage />} />
                </Route>
                <Route
                  element={<ProtectedRoute permission={PERMISSIONS.PROPERTIES_READ} />}
                >
                  <Route path="properties" element={<PropertiesPage />} />
                </Route>
                <Route element={<ProtectedRoute permission={PERMISSIONS.TEAM_READ} />}>
                  <Route path="team" element={<TeamPage />} />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
