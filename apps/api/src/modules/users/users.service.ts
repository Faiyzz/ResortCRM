import bcrypt from 'bcryptjs';
import type { AuthUser, CreateUserRequest, UpdateUserRequest } from '@crm/types';
import { canManageRole } from '@crm/types';
import { getRepositories } from '../../shared/data/data-source.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../../shared/errors/app-error.js';
import { scopedPropertyId } from '../../shared/utils/scope.js';

export class UsersService {
  async list(user: AuthUser, page: number, limit: number, search?: string) {
    const repos = getRepositories();
    return repos.users.list({
      page,
      limit,
      search,
      propertyId: scopedPropertyId(user) ?? undefined,
    });
  }

  async getById(actor: AuthUser, id: string) {
    const repos = getRepositories();
    const user = await repos.users.findById(id);
    if (!user) throw new NotFoundError('User', id);
    const scope = scopedPropertyId(actor);
    if (scope && user.propertyId && user.propertyId !== scope && user.role !== 'DIRECTOR') {
      throw new NotFoundError('User', id);
    }
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      propertyId: user.propertyId,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      deletedAt: user.deletedAt,
    };
  }

  async create(actor: AuthUser, dto: CreateUserRequest) {
    if (!canManageRole(actor.role, dto.role)) {
      throw new ForbiddenError('Cannot create a user with this role');
    }
    const repos = getRepositories();
    const existing = await repos.users.findByEmail(dto.email);
    if (existing) throw new ConflictError('Email already in use', 'email');

    const propertyId =
      actor.role === 'DIRECTOR' ? (dto.propertyId ?? null) : (actor.propertyId ?? null);

    const passwordHash = await bcrypt.hash(dto.password, 10);
    return repos.users.create({
      email: dto.email,
      passwordHash,
      firstName: dto.firstName,
      lastName: dto.lastName,
      role: dto.role,
      propertyId,
    });
  }

  async update(actor: AuthUser, id: string, dto: UpdateUserRequest) {
    const target = await this.getById(actor, id);
    if (dto.role && !canManageRole(actor.role, dto.role)) {
      throw new ForbiddenError('Cannot assign this role');
    }
    if (!canManageRole(actor.role, target.role) && actor.id !== id) {
      throw new ForbiddenError('Cannot manage this user');
    }
    const repos = getRepositories();
    return repos.users.update(id, dto);
  }
}

export const usersService = new UsersService();
