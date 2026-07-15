import type { AuthUser, CreateGuestRequest, UpdateGuestRequest } from '@crm/types';
import { getRepositories } from '../../shared/data/data-source.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { scopedPropertyId } from '../../shared/utils/scope.js';

export class GuestsService {
  async list(user: AuthUser, page: number, limit: number, search?: string) {
    const repos = getRepositories();
    return repos.guests.list({
      page,
      limit,
      search,
      propertyId: scopedPropertyId(user) ?? undefined,
    });
  }

  async getById(user: AuthUser, id: string) {
    const repos = getRepositories();
    const guest = await repos.guests.findById(id);
    if (!guest) throw new NotFoundError('Guest', id);
    const scope = scopedPropertyId(user);
    if (scope && guest.propertyId && guest.propertyId !== scope) {
      throw new NotFoundError('Guest', id);
    }
    return guest;
  }

  async create(user: AuthUser, dto: CreateGuestRequest) {
    const repos = getRepositories();
    const propertyId = dto.propertyId ?? user.propertyId ?? null;
    const guest = await repos.guests.create({ ...dto, propertyId });
    await repos.activities.create({
      type: 'GUEST_CREATED',
      message: `Guest ${guest.firstName} ${guest.lastName} created`,
      actorId: user.id,
      entityType: 'guest',
      entityId: guest.id,
      propertyId: guest.propertyId,
    });
    return guest;
  }

  async update(user: AuthUser, id: string, dto: UpdateGuestRequest) {
    await this.getById(user, id);
    const repos = getRepositories();
    const guest = await repos.guests.update(id, dto);
    await repos.activities.create({
      type: 'GUEST_UPDATED',
      message: `Guest ${guest.firstName} ${guest.lastName} updated`,
      actorId: user.id,
      entityType: 'guest',
      entityId: guest.id,
      propertyId: guest.propertyId,
    });
    return guest;
  }
}

export const guestsService = new GuestsService();
