import type { AuthUser, UpdatePropertyRequest } from '@crm/types';
import { getRepositories } from '../../shared/data/data-source.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { scopedPropertyId } from '../../shared/utils/scope.js';

export class PropertiesService {
  async list(user: AuthUser, page: number, limit: number, search?: string) {
    const repos = getRepositories();
    return repos.properties.list({
      page,
      limit,
      search,
      propertyId: scopedPropertyId(user) ?? undefined,
    });
  }

  async getById(user: AuthUser, id: string) {
    const repos = getRepositories();
    const property = await repos.properties.findById(id);
    if (!property) throw new NotFoundError('Property', id);
    const scope = scopedPropertyId(user);
    if (scope && property.id !== scope) throw new NotFoundError('Property', id);
    return property;
  }

  async update(user: AuthUser, id: string, dto: UpdatePropertyRequest) {
    await this.getById(user, id);
    const repos = getRepositories();
    return repos.properties.update(id, dto);
  }
}

export const propertiesService = new PropertiesService();
