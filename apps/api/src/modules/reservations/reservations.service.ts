import type { AuthUser, CreateReservationRequest, UpdateReservationRequest } from '@crm/types';
import { RESERVATION_STATUSES } from '@crm/types';
import { getRepositories } from '../../shared/data/data-source.js';
import { NotFoundError, ValidationError } from '../../shared/errors/app-error.js';
import { scopedPropertyId } from '../../shared/utils/scope.js';

export class ReservationsService {
  async list(user: AuthUser, page: number, limit: number, search?: string, status?: string) {
    const repos = getRepositories();
    return repos.reservations.list({
      page,
      limit,
      search,
      status,
      propertyId: scopedPropertyId(user) ?? undefined,
    });
  }

  async getById(user: AuthUser, id: string) {
    const repos = getRepositories();
    const reservation = await repos.reservations.findById(id);
    if (!reservation) throw new NotFoundError('Reservation', id);
    const scope = scopedPropertyId(user);
    if (scope && reservation.propertyId !== scope) {
      throw new NotFoundError('Reservation', id);
    }
    return reservation;
  }

  async create(user: AuthUser, dto: CreateReservationRequest) {
    const repos = getRepositories();
    const guest = await repos.guests.findById(dto.guestId);
    if (!guest) throw new ValidationError('Guest not found', 'guestId');
    const property = await repos.properties.findById(dto.propertyId);
    if (!property) throw new ValidationError('Property not found', 'propertyId');

    const scope = scopedPropertyId(user);
    if (scope && dto.propertyId !== scope) {
      throw new ValidationError('Cannot create reservation outside your property', 'propertyId');
    }

    const reservation = await repos.reservations.create(dto);
    await repos.activities.create({
      type: 'RESERVATION_CREATED',
      message: `Reservation ${reservation.confirmationCode} created`,
      actorId: user.id,
      entityType: 'reservation',
      entityId: reservation.id,
      propertyId: reservation.propertyId,
    });
    return reservation;
  }

  async update(user: AuthUser, id: string, dto: UpdateReservationRequest) {
    await this.getById(user, id);
    const repos = getRepositories();
    return repos.reservations.update(id, dto);
  }

  async checkIn(user: AuthUser, id: string) {
    const reservation = await this.getById(user, id);
    if (reservation.status !== RESERVATION_STATUSES.CONFIRMED) {
      throw new ValidationError('Only confirmed reservations can be checked in');
    }
    const repos = getRepositories();
    const updated = await repos.reservations.update(id, {
      status: RESERVATION_STATUSES.CHECKED_IN,
      assignedToId: user.id,
    });
    await repos.activities.create({
      type: 'CHECK_IN',
      message: `${reservation.confirmationCode} checked in`,
      actorId: user.id,
      entityType: 'reservation',
      entityId: id,
      propertyId: reservation.propertyId,
    });
    return updated;
  }

  async checkOut(user: AuthUser, id: string) {
    const reservation = await this.getById(user, id);
    if (reservation.status !== RESERVATION_STATUSES.CHECKED_IN) {
      throw new ValidationError('Only in-house guests can be checked out');
    }
    const repos = getRepositories();
    const updated = await repos.reservations.update(id, {
      status: RESERVATION_STATUSES.CHECKED_OUT,
    });
    await repos.activities.create({
      type: 'CHECK_OUT',
      message: `${reservation.confirmationCode} checked out`,
      actorId: user.id,
      entityType: 'reservation',
      entityId: id,
      propertyId: reservation.propertyId,
    });
    return updated;
  }
}

export const reservationsService = new ReservationsService();
