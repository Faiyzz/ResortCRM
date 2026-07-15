import { z } from 'zod';
import { PROPERTY_STATUSES } from '@crm/types';

export const updatePropertySchema = z.object({
  name: z.string().min(1).max(120).optional(),
  location: z.string().min(1).max(120).optional(),
  unitCount: z.number().int().min(1).max(5000).optional(),
  status: z
    .enum([PROPERTY_STATUSES.ACTIVE, PROPERTY_STATUSES.SEASONAL, PROPERTY_STATUSES.MAINTENANCE])
    .optional(),
  description: z.string().max(2000).optional(),
});
