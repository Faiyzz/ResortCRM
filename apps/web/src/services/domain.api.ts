import { api, getList } from './api-client';
import type {
  CreateGuestRequest,
  CreateLeadRequest,
  CreateReservationRequest,
  CreateUserRequest,
  DashboardSummary,
  Guest,
  Lead,
  Property,
  Reservation,
  UpdateGuestRequest,
  UpdateLeadRequest,
  UpdatePropertyRequest,
  UpdateReservationRequest,
  UpdateUserRequest,
  User,
} from '@crm/types';

export const dashboardApi = {
  summary: () => api.get<DashboardSummary>('/dashboard/summary'),
};

export const guestsApi = {
  list: (params?: Record<string, string | number | undefined>) =>
    getList<Guest>('/guests', params),
  get: (id: string) => api.get<Guest>(`/guests/${id}`),
  create: (dto: CreateGuestRequest) => api.post<Guest>('/guests', dto),
  update: (id: string, dto: UpdateGuestRequest) => api.patch<Guest>(`/guests/${id}`, dto),
};

export const reservationsApi = {
  list: (params?: Record<string, string | number | undefined>) =>
    getList<Reservation>('/reservations', params),
  get: (id: string) => api.get<Reservation>(`/reservations/${id}`),
  create: (dto: CreateReservationRequest) => api.post<Reservation>('/reservations', dto),
  update: (id: string, dto: UpdateReservationRequest) =>
    api.patch<Reservation>(`/reservations/${id}`, dto),
  checkIn: (id: string) => api.post<Reservation>(`/reservations/${id}/check-in`),
  checkOut: (id: string) => api.post<Reservation>(`/reservations/${id}/check-out`),
};

export const leadsApi = {
  list: (params?: Record<string, string | number | undefined>) =>
    getList<Lead>('/leads', params),
  get: (id: string) => api.get<Lead>(`/leads/${id}`),
  create: (dto: CreateLeadRequest) => api.post<Lead>('/leads', dto),
  update: (id: string, dto: UpdateLeadRequest) => api.patch<Lead>(`/leads/${id}`, dto),
  remove: (id: string) => api.delete<void>(`/leads/${id}`),
};

export const propertiesApi = {
  list: (params?: Record<string, string | number | undefined>) =>
    getList<Property>('/properties', params),
  get: (id: string) => api.get<Property>(`/properties/${id}`),
  update: (id: string, dto: UpdatePropertyRequest) =>
    api.patch<Property>(`/properties/${id}`, dto),
};

export const usersApi = {
  list: (params?: Record<string, string | number | undefined>) =>
    getList<User>('/users', params),
  create: (dto: CreateUserRequest) => api.post<User>('/users', dto),
  update: (id: string, dto: UpdateUserRequest) => api.patch<User>(`/users/${id}`, dto),
};
