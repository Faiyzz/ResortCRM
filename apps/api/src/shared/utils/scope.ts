import { ROLES, type AuthUser } from '@crm/types';

/** Director sees all; others are scoped to their property when set. */
export function scopedPropertyId(user: AuthUser): string | null | undefined {
  if (user.role === ROLES.DIRECTOR) return undefined;
  return user.propertyId;
}
