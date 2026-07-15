import { z } from 'zod';
import { RESERVATION_STATUSES } from '@crm/types';

const statusEnum = z.enum([
  RESERVATION_STATUSES.INQUIRY,
  RESERVATION_STATUSES.CONFIRMED,
  RESERVATION_STATUSES.CHECKED_IN,
  RESERVATION_STATUSES.CHECKED_OUT,
  RESERVATION_STATUSES.CANCELLED,
]);

export const createReservationSchema = z.object({
  guestId: z.string().uuid(),
  propertyId: z.string().uuid(),
  unitLabel: z.string().min(1).max(40),
  checkIn: z.string().min(8),
  checkOut: z.string().min(8),
  adults: z.number().int().min(1).max(20),
  children: z.number().int().min(0).max(20).optional(),
  totalAmount: z.number().min(0),
  currency: z.string().length(3).optional(),
  notes: z.string().max(2000).optional(),
  status: statusEnum.optional(),
});

export const updateReservationSchema = z.object({
  unitLabel: z.string().min(1).max(40).optional(),
  checkIn: z.string().min(8).optional(),
  checkOut: z.string().min(8).optional(),
  adults: z.number().int().min(1).max(20).optional(),
  children: z.number().int().min(0).max(20).optional(),
  totalAmount: z.number().min(0).optional(),
  notes: z.string().max(2000).optional(),
  status: statusEnum.optional(),
  assignedToId: z.string().uuid().nullable().optional(),
});
