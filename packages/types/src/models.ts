import type { Role } from './rbac.js';

export interface ApiSuccessResponse<T> {
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    field?: string;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface Timestamps {
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface User extends Timestamps {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  propertyId: string | null;
  isActive: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  propertyId: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export interface Property extends Timestamps {
  id: string;
  name: string;
  code: string;
  location: string;
  unitCount: number;
  status: PropertyStatus;
  description: string;
}

export const PROPERTY_STATUSES = {
  ACTIVE: 'ACTIVE',
  SEASONAL: 'SEASONAL',
  MAINTENANCE: 'MAINTENANCE',
} as const;

export type PropertyStatus = (typeof PROPERTY_STATUSES)[keyof typeof PROPERTY_STATUSES];

export const GUEST_TIERS = {
  STANDARD: 'STANDARD',
  PREFERRED: 'PREFERRED',
  VIP: 'VIP',
} as const;

export type GuestTier = (typeof GUEST_TIERS)[keyof typeof GUEST_TIERS];

export interface Guest extends Timestamps {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  tier: GuestTier;
  nationality: string;
  notes: string;
  propertyId: string | null;
  totalStays: number;
  lifetimeValue: number;
}

export const RESERVATION_STATUSES = {
  INQUIRY: 'INQUIRY',
  CONFIRMED: 'CONFIRMED',
  CHECKED_IN: 'CHECKED_IN',
  CHECKED_OUT: 'CHECKED_OUT',
  CANCELLED: 'CANCELLED',
} as const;

export type ReservationStatus =
  (typeof RESERVATION_STATUSES)[keyof typeof RESERVATION_STATUSES];

export interface Reservation extends Timestamps {
  id: string;
  confirmationCode: string;
  guestId: string;
  propertyId: string;
  unitLabel: string;
  checkIn: string;
  checkOut: string;
  status: ReservationStatus;
  adults: number;
  children: number;
  totalAmount: number;
  currency: string;
  notes: string;
  assignedToId: string | null;
}

export const LEAD_STAGES = {
  NEW: 'NEW',
  CONTACTED: 'CONTACTED',
  QUALIFIED: 'QUALIFIED',
  PROPOSAL: 'PROPOSAL',
  WON: 'WON',
  LOST: 'LOST',
} as const;

export type LeadStage = (typeof LEAD_STAGES)[keyof typeof LEAD_STAGES];

export interface Lead extends Timestamps {
  id: string;
  title: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  stage: LeadStage;
  source: string;
  estimatedValue: number;
  propertyId: string | null;
  ownerId: string | null;
  notes: string;
  expectedCloseDate: string | null;
}

export interface Activity extends Timestamps {
  id: string;
  type: string;
  message: string;
  actorId: string | null;
  entityType: string;
  entityId: string;
  propertyId: string | null;
}

export interface DashboardSummary {
  arrivalsToday: number;
  departuresToday: number;
  inHouse: number;
  openLeads: number;
  occupancyPercent: number;
  revenueMonth: number;
  recentActivity: Activity[];
}

export interface CreateGuestRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  tier?: GuestTier;
  nationality?: string;
  notes?: string;
  propertyId?: string | null;
}

export interface UpdateGuestRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  tier?: GuestTier;
  nationality?: string;
  notes?: string;
  propertyId?: string | null;
}

export interface CreateReservationRequest {
  guestId: string;
  propertyId: string;
  unitLabel: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children?: number;
  totalAmount: number;
  currency?: string;
  notes?: string;
  status?: ReservationStatus;
}

export interface UpdateReservationRequest {
  unitLabel?: string;
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
  totalAmount?: number;
  notes?: string;
  status?: ReservationStatus;
  assignedToId?: string | null;
}

export interface CreateLeadRequest {
  title: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  stage?: LeadStage;
  source?: string;
  estimatedValue?: number;
  propertyId?: string | null;
  notes?: string;
  expectedCloseDate?: string | null;
}

export interface UpdateLeadRequest {
  title?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  stage?: LeadStage;
  source?: string;
  estimatedValue?: number;
  propertyId?: string | null;
  ownerId?: string | null;
  notes?: string;
  expectedCloseDate?: string | null;
}

export interface UpdatePropertyRequest {
  name?: string;
  location?: string;
  unitCount?: number;
  status?: PropertyStatus;
  description?: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: Role;
  propertyId?: string | null;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  role?: Role;
  propertyId?: string | null;
  isActive?: boolean;
}
