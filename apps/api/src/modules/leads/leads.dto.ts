import { z } from 'zod';
import { LEAD_STAGES } from '@crm/types';

const stageEnum = z.enum([
  LEAD_STAGES.NEW,
  LEAD_STAGES.CONTACTED,
  LEAD_STAGES.QUALIFIED,
  LEAD_STAGES.PROPOSAL,
  LEAD_STAGES.WON,
  LEAD_STAGES.LOST,
]);

export const createLeadSchema = z.object({
  title: z.string().min(1).max(200),
  contactName: z.string().min(1).max(120),
  contactEmail: z.string().email(),
  contactPhone: z.string().max(40).optional(),
  stage: stageEnum.optional(),
  source: z.string().max(80).optional(),
  estimatedValue: z.number().min(0).optional(),
  propertyId: z.string().uuid().nullable().optional(),
  notes: z.string().max(2000).optional(),
  expectedCloseDate: z.string().nullable().optional(),
});

export const updateLeadSchema = createLeadSchema.partial().extend({
  ownerId: z.string().uuid().nullable().optional(),
});
