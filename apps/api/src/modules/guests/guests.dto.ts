import { z } from 'zod';
import { GUEST_TIERS } from '@crm/types';

export const createGuestSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().min(3).max(40),
  tier: z.enum([GUEST_TIERS.STANDARD, GUEST_TIERS.PREFERRED, GUEST_TIERS.VIP]).optional(),
  nationality: z.string().max(80).optional(),
  notes: z.string().max(2000).optional(),
  propertyId: z.string().uuid().nullable().optional(),
});

export const updateGuestSchema = createGuestSchema.partial();
