export const ROLES = {
  DIRECTOR: 'DIRECTOR',
  RESORT_MANAGER: 'RESORT_MANAGER',
  SALES_MANAGER: 'SALES_MANAGER',
  FRONT_DESK: 'FRONT_DESK',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_RANK: Record<Role, number> = {
  DIRECTOR: 4,
  RESORT_MANAGER: 3,
  SALES_MANAGER: 2,
  FRONT_DESK: 1,
};

export const ROLE_LABELS: Record<Role, string> = {
  DIRECTOR: 'Director',
  RESORT_MANAGER: 'Resort Manager',
  SALES_MANAGER: 'Sales Manager',
  FRONT_DESK: 'Front Desk',
};

export const PERMISSIONS = {
  GUESTS_READ: 'guests:read',
  GUESTS_WRITE: 'guests:write',
  GUESTS_DELETE: 'guests:delete',
  RESERVATIONS_READ: 'reservations:read',
  RESERVATIONS_WRITE: 'reservations:write',
  RESERVATIONS_CHECKIN: 'reservations:checkin',
  LEADS_READ: 'leads:read',
  LEADS_WRITE: 'leads:write',
  LEADS_DELETE: 'leads:delete',
  PROPERTIES_READ: 'properties:read',
  PROPERTIES_WRITE: 'properties:write',
  TEAM_READ: 'team:read',
  TEAM_WRITE: 'team:write',
  REPORTS_READ: 'reports:read',
  SETTINGS_WRITE: 'settings:write',
  DASHBOARD_READ: 'dashboard:read',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  DIRECTOR: Object.values(PERMISSIONS),
  RESORT_MANAGER: [
    PERMISSIONS.GUESTS_READ,
    PERMISSIONS.GUESTS_WRITE,
    PERMISSIONS.RESERVATIONS_READ,
    PERMISSIONS.RESERVATIONS_WRITE,
    PERMISSIONS.RESERVATIONS_CHECKIN,
    PERMISSIONS.LEADS_READ,
    PERMISSIONS.LEADS_WRITE,
    PERMISSIONS.PROPERTIES_READ,
    PERMISSIONS.PROPERTIES_WRITE,
    PERMISSIONS.TEAM_READ,
    PERMISSIONS.TEAM_WRITE,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.DASHBOARD_READ,
  ],
  SALES_MANAGER: [
    PERMISSIONS.GUESTS_READ,
    PERMISSIONS.GUESTS_WRITE,
    PERMISSIONS.RESERVATIONS_READ,
    PERMISSIONS.RESERVATIONS_WRITE,
    PERMISSIONS.LEADS_READ,
    PERMISSIONS.LEADS_WRITE,
    PERMISSIONS.LEADS_DELETE,
    PERMISSIONS.PROPERTIES_READ,
    PERMISSIONS.TEAM_READ,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.DASHBOARD_READ,
  ],
  FRONT_DESK: [
    PERMISSIONS.GUESTS_READ,
    PERMISSIONS.GUESTS_WRITE,
    PERMISSIONS.RESERVATIONS_READ,
    PERMISSIONS.RESERVATIONS_WRITE,
    PERMISSIONS.RESERVATIONS_CHECKIN,
    PERMISSIONS.PROPERTIES_READ,
    PERMISSIONS.DASHBOARD_READ,
  ],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function hasAnyPermission(role: Role, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

export function hasAllPermissions(role: Role, permissions: Permission[]): boolean {
  return permissions.every((p) => hasPermission(role, p));
}

export function canManageRole(actor: Role, target: Role): boolean {
  if (actor === ROLES.DIRECTOR) return true;
  if (actor === ROLES.RESORT_MANAGER) {
    return ROLE_RANK[target] < ROLE_RANK[ROLES.RESORT_MANAGER];
  }
  return false;
}
