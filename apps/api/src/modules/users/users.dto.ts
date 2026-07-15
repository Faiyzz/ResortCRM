import { z } from 'zod';
import { ROLES } from '@crm/types';

export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  role: z.enum([
    ROLES.DIRECTOR,
    ROLES.RESORT_MANAGER,
    ROLES.SALES_MANAGER,
    ROLES.FRONT_DESK,
  ]),
  propertyId: z.string().uuid().nullable().optional(),
});

export const updateUserSchema = z.object({
  firstName: z.string().min(1).max(80).optional(),
  lastName: z.string().min(1).max(80).optional(),
  role: z
    .enum([ROLES.DIRECTOR, ROLES.RESORT_MANAGER, ROLES.SALES_MANAGER, ROLES.FRONT_DESK])
    .optional(),
  propertyId: z.string().uuid().nullable().optional(),
  isActive: z.boolean().optional(),
});
