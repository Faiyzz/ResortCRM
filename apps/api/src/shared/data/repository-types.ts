import type {
  Activity,
  CreateGuestRequest,
  CreateLeadRequest,
  CreateReservationRequest,
  Guest,
  Lead,
  PaginationMeta,
  Property,
  Reservation,
  UpdateGuestRequest,
  UpdateLeadRequest,
  UpdatePropertyRequest,
  UpdateReservationRequest,
  UpdateUserRequest,
  User,
} from '@crm/types';
import type { RefreshSession, StoredUser } from './mock-store.js';

export interface ListParams {
  page: number;
  limit: number;
  search?: string;
  propertyId?: string | null;
}

export interface ListResult<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface UserRepository {
  findByEmail(email: string): Promise<StoredUser | null>;
  findById(id: string): Promise<StoredUser | null>;
  list(params: ListParams): Promise<ListResult<User>>;
  create(data: {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    role: User['role'];
    propertyId?: string | null;
  }): Promise<User>;
  update(id: string, data: UpdateUserRequest): Promise<User>;
}

export interface PropertyRepository {
  list(params: ListParams): Promise<ListResult<Property>>;
  findById(id: string): Promise<Property | null>;
  update(id: string, data: UpdatePropertyRequest): Promise<Property>;
}

export interface GuestRepository {
  list(params: ListParams): Promise<ListResult<Guest>>;
  findById(id: string): Promise<Guest | null>;
  create(data: CreateGuestRequest): Promise<Guest>;
  update(id: string, data: UpdateGuestRequest): Promise<Guest>;
}

export interface ReservationRepository {
  list(params: ListParams & { status?: string }): Promise<ListResult<Reservation>>;
  findById(id: string): Promise<Reservation | null>;
  create(data: CreateReservationRequest): Promise<Reservation>;
  update(id: string, data: UpdateReservationRequest): Promise<Reservation>;
  countByStatus(propertyId?: string | null): Promise<Record<string, number>>;
}

export interface LeadRepository {
  list(params: ListParams & { stage?: string }): Promise<ListResult<Lead>>;
  findById(id: string): Promise<Lead | null>;
  create(data: CreateLeadRequest): Promise<Lead>;
  update(id: string, data: UpdateLeadRequest): Promise<Lead>;
  softDelete(id: string): Promise<void>;
}

export interface ActivityRepository {
  listRecent(limit: number, propertyId?: string | null): Promise<Activity[]>;
  create(data: Omit<Activity, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>): Promise<Activity>;
}

export interface SessionRepository {
  create(session: Omit<RefreshSession, 'id'> & { id?: string }): Promise<RefreshSession>;
  findByTokenHash(tokenHash: string): Promise<RefreshSession | null>;
  revoke(id: string): Promise<void>;
  revokeAllForUser(userId: string): Promise<void>;
}

export interface DataRepositories {
  users: UserRepository;
  properties: PropertyRepository;
  guests: GuestRepository;
  reservations: ReservationRepository;
  leads: LeadRepository;
  activities: ActivityRepository;
  sessions: SessionRepository;
}
