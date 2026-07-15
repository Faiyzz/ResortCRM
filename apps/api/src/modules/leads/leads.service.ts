import type { AuthUser, CreateLeadRequest, UpdateLeadRequest } from '@crm/types';
import { getRepositories } from '../../shared/data/data-source.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { scopedPropertyId } from '../../shared/utils/scope.js';

export class LeadsService {
  async list(user: AuthUser, page: number, limit: number, search?: string, stage?: string) {
    const repos = getRepositories();
    return repos.leads.list({
      page,
      limit,
      search,
      stage,
      propertyId: scopedPropertyId(user) ?? undefined,
    });
  }

  async getById(user: AuthUser, id: string) {
    const repos = getRepositories();
    const lead = await repos.leads.findById(id);
    if (!lead) throw new NotFoundError('Lead', id);
    const scope = scopedPropertyId(user);
    if (scope && lead.propertyId && lead.propertyId !== scope) {
      throw new NotFoundError('Lead', id);
    }
    return lead;
  }

  async create(user: AuthUser, dto: CreateLeadRequest) {
    const repos = getRepositories();
    const lead = await repos.leads.create({
      ...dto,
      propertyId: dto.propertyId ?? user.propertyId ?? null,
    });
    const owned = await repos.leads.update(lead.id, { ownerId: user.id });
    await repos.activities.create({
      type: 'LEAD_CREATED',
      message: `Lead "${owned.title}" created`,
      actorId: user.id,
      entityType: 'lead',
      entityId: owned.id,
      propertyId: owned.propertyId,
    });
    return owned;
  }

  async update(user: AuthUser, id: string, dto: UpdateLeadRequest) {
    const existing = await this.getById(user, id);
    const repos = getRepositories();
    const lead = await repos.leads.update(id, dto);
    if (dto.stage && dto.stage !== existing.stage) {
      await repos.activities.create({
        type: 'LEAD_UPDATED',
        message: `Lead "${lead.title}" moved to ${lead.stage}`,
        actorId: user.id,
        entityType: 'lead',
        entityId: lead.id,
        propertyId: lead.propertyId,
      });
    }
    return lead;
  }

  async remove(user: AuthUser, id: string) {
    await this.getById(user, id);
    const repos = getRepositories();
    await repos.leads.softDelete(id);
  }
}

export const leadsService = new LeadsService();
