import type { AuthUser, DashboardSummary } from '@crm/types';
import { RESERVATION_STATUSES } from '@crm/types';
import { getRepositories } from '../../shared/data/data-source.js';
import { scopedPropertyId } from '../../shared/utils/scope.js';

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export class DashboardService {
  async summary(user: AuthUser): Promise<DashboardSummary> {
    const repos = getRepositories();
    const scope = scopedPropertyId(user) ?? undefined;
    const today = todayISO();

    const [reservations, leads, properties, activity] = await Promise.all([
      repos.reservations.list({ page: 1, limit: 500, propertyId: scope }),
      repos.leads.list({ page: 1, limit: 500, propertyId: scope }),
      repos.properties.list({ page: 1, limit: 100, propertyId: scope }),
      repos.activities.listRecent(8, scope),
    ]);

    const arrivalsToday = reservations.items.filter(
      (r) =>
        r.checkIn === today &&
        (r.status === RESERVATION_STATUSES.CONFIRMED || r.status === RESERVATION_STATUSES.CHECKED_IN),
    ).length;

    const departuresToday = reservations.items.filter(
      (r) =>
        r.checkOut === today &&
        (r.status === RESERVATION_STATUSES.CHECKED_IN ||
          r.status === RESERVATION_STATUSES.CHECKED_OUT),
    ).length;

    const inHouse = reservations.items.filter(
      (r) => r.status === RESERVATION_STATUSES.CHECKED_IN,
    ).length;

    const openLeads = leads.items.filter(
      (l) => l.stage !== 'WON' && l.stage !== 'LOST',
    ).length;

    const totalUnits = properties.items.reduce((sum, p) => sum + p.unitCount, 0) || 1;
    const occupiedish = reservations.items.filter(
      (r) =>
        r.status === RESERVATION_STATUSES.CHECKED_IN ||
        r.status === RESERVATION_STATUSES.CONFIRMED,
    ).length;
    const occupancyPercent = Math.min(100, Math.round((occupiedish / totalUnits) * 1000) / 10);

    const revenueMonth = reservations.items
      .filter((r) => r.status !== RESERVATION_STATUSES.CANCELLED)
      .reduce((sum, r) => sum + r.totalAmount, 0);

    return {
      arrivalsToday,
      departuresToday,
      inHouse,
      openLeads,
      occupancyPercent,
      revenueMonth,
      recentActivity: activity,
    };
  }
}

export const dashboardService = new DashboardService();
