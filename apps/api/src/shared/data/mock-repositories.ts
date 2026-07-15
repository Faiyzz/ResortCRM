import type {
  CreateGuestRequest,
  CreateLeadRequest,
  CreateReservationRequest,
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
import { NotFoundError } from '../errors/app-error.js';
import { paginate } from '../utils/response.js';
import { getMockStore, newId, touch, type RefreshSession, type StoredUser } from './mock-store.js';
import type {
  ActivityRepository,
  DataRepositories,
  GuestRepository,
  LeadRepository,
  ListParams,
  PropertyRepository,
  ReservationRepository,
  SessionRepository,
  UserRepository,
} from './repository-types.js';

function toPublicUser(u: StoredUser): User {
  return {
    id: u.id,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    role: u.role,
    propertyId: u.propertyId,
    isActive: u.isActive,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
    deletedAt: u.deletedAt,
  };
}

function matchesSearch(haystack: string, search?: string) {
  if (!search) return true;
  return haystack.toLowerCase().includes(search.toLowerCase());
}

function filterProperty<T extends { propertyId: string | null | undefined }>(
  items: T[],
  propertyId?: string | null,
) {
  if (!propertyId) return items;
  return items.filter((i) => i.propertyId === propertyId || i.propertyId == null);
}

class MockUserRepository implements UserRepository {
  async findByEmail(email: string) {
    const store = await getMockStore();
    return store.users.find((u) => u.email.toLowerCase() === email.toLowerCase() && !u.deletedAt) ?? null;
  }

  async findById(id: string) {
    const store = await getMockStore();
    return store.users.find((u) => u.id === id && !u.deletedAt) ?? null;
  }

  async list(params: ListParams) {
    const store = await getMockStore();
    let items = store.users.filter((u) => !u.deletedAt);
    if (params.propertyId) {
      items = items.filter((u) => u.propertyId === params.propertyId || u.role === 'DIRECTOR');
    }
    items = items.filter((u) =>
      matchesSearch(`${u.firstName} ${u.lastName} ${u.email}`, params.search),
    );
    const { items: pageItems, meta } = paginate(items, params.page, params.limit);
    return { items: pageItems.map(toPublicUser), meta };
  }

  async create(data: {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    role: User['role'];
    propertyId?: string | null;
  }) {
    const store = await getMockStore();
    const stamp = touch();
    const user: StoredUser = {
      id: newId(),
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role,
      propertyId: data.propertyId ?? null,
      isActive: true,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    };
    store.users.push(user);
    return toPublicUser(user);
  }

  async update(id: string, data: UpdateUserRequest) {
    const store = await getMockStore();
    const user = store.users.find((u) => u.id === id && !u.deletedAt);
    if (!user) throw new NotFoundError('User', id);
    Object.assign(user, {
      ...data,
      updatedAt: touch(),
    });
    return toPublicUser(user);
  }
}

class MockPropertyRepository implements PropertyRepository {
  async list(params: ListParams) {
    const store = await getMockStore();
    let items = store.properties.filter((p) => !p.deletedAt);
    if (params.propertyId) {
      items = items.filter((p) => p.id === params.propertyId);
    }
    items = items.filter((p) => matchesSearch(`${p.name} ${p.code} ${p.location}`, params.search));
    return paginate(items, params.page, params.limit);
  }

  async findById(id: string) {
    const store = await getMockStore();
    return store.properties.find((p) => p.id === id && !p.deletedAt) ?? null;
  }

  async update(id: string, data: UpdatePropertyRequest) {
    const store = await getMockStore();
    const property = store.properties.find((p) => p.id === id && !p.deletedAt);
    if (!property) throw new NotFoundError('Property', id);
    Object.assign(property, { ...data, updatedAt: touch() });
    return property;
  }
}

class MockGuestRepository implements GuestRepository {
  async list(params: ListParams) {
    const store = await getMockStore();
    let items = store.guests.filter((g) => !g.deletedAt);
    items = filterProperty(items, params.propertyId);
    items = items.filter((g) =>
      matchesSearch(`${g.firstName} ${g.lastName} ${g.email} ${g.phone}`, params.search),
    );
    return paginate(items, params.page, params.limit);
  }

  async findById(id: string) {
    const store = await getMockStore();
    return store.guests.find((g) => g.id === id && !g.deletedAt) ?? null;
  }

  async create(data: CreateGuestRequest) {
    const store = await getMockStore();
    const stamp = touch();
    const guest: Guest = {
      id: newId(),
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      tier: data.tier ?? 'STANDARD',
      nationality: data.nationality ?? '',
      notes: data.notes ?? '',
      propertyId: data.propertyId ?? null,
      totalStays: 0,
      lifetimeValue: 0,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    };
    store.guests.push(guest);
    return guest;
  }

  async update(id: string, data: UpdateGuestRequest) {
    const store = await getMockStore();
    const guest = store.guests.find((g) => g.id === id && !g.deletedAt);
    if (!guest) throw new NotFoundError('Guest', id);
    Object.assign(guest, { ...data, updatedAt: touch() });
    return guest;
  }
}

class MockReservationRepository implements ReservationRepository {
  async list(params: ListParams & { status?: string }) {
    const store = await getMockStore();
    let items = store.reservations.filter((r) => !r.deletedAt);
    if (params.propertyId) {
      items = items.filter((r) => r.propertyId === params.propertyId);
    }
    if (params.status) {
      items = items.filter((r) => r.status === params.status);
    }
    if (params.search) {
      items = items.filter((r) =>
        matchesSearch(`${r.confirmationCode} ${r.unitLabel} ${r.notes}`, params.search),
      );
    }
    items = [...items].sort((a, b) => a.checkIn.localeCompare(b.checkIn));
    return paginate(items, params.page, params.limit);
  }

  async findById(id: string) {
    const store = await getMockStore();
    return store.reservations.find((r) => r.id === id && !r.deletedAt) ?? null;
  }

  async create(data: CreateReservationRequest) {
    const store = await getMockStore();
    const stamp = touch();
    const code = `RSV-${1000 + store.reservations.length + 1}`;
    const reservation: Reservation = {
      id: newId(),
      confirmationCode: code,
      guestId: data.guestId,
      propertyId: data.propertyId,
      unitLabel: data.unitLabel,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      status: data.status ?? 'CONFIRMED',
      adults: data.adults,
      children: data.children ?? 0,
      totalAmount: data.totalAmount,
      currency: data.currency ?? 'USD',
      notes: data.notes ?? '',
      assignedToId: null,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    };
    store.reservations.push(reservation);
    return reservation;
  }

  async update(id: string, data: UpdateReservationRequest) {
    const store = await getMockStore();
    const reservation = store.reservations.find((r) => r.id === id && !r.deletedAt);
    if (!reservation) throw new NotFoundError('Reservation', id);
    Object.assign(reservation, { ...data, updatedAt: touch() });
    return reservation;
  }

  async countByStatus(propertyId?: string | null) {
    const store = await getMockStore();
    let items = store.reservations.filter((r) => !r.deletedAt);
    if (propertyId) items = items.filter((r) => r.propertyId === propertyId);
    return items.reduce<Record<string, number>>((acc, r) => {
      acc[r.status] = (acc[r.status] ?? 0) + 1;
      return acc;
    }, {});
  }
}

class MockLeadRepository implements LeadRepository {
  async list(params: ListParams & { stage?: string }) {
    const store = await getMockStore();
    let items = store.leads.filter((l) => !l.deletedAt);
    items = filterProperty(items, params.propertyId);
    if (params.stage) items = items.filter((l) => l.stage === params.stage);
    items = items.filter((l) =>
      matchesSearch(`${l.title} ${l.contactName} ${l.contactEmail}`, params.search),
    );
    return paginate(items, params.page, params.limit);
  }

  async findById(id: string) {
    const store = await getMockStore();
    return store.leads.find((l) => l.id === id && !l.deletedAt) ?? null;
  }

  async create(data: CreateLeadRequest) {
    const store = await getMockStore();
    const stamp = touch();
    const lead: Lead = {
      id: newId(),
      title: data.title,
      contactName: data.contactName,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone ?? '',
      stage: data.stage ?? 'NEW',
      source: data.source ?? 'Manual',
      estimatedValue: data.estimatedValue ?? 0,
      propertyId: data.propertyId ?? null,
      ownerId: null,
      notes: data.notes ?? '',
      expectedCloseDate: data.expectedCloseDate ?? null,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    };
    store.leads.push(lead);
    return lead;
  }

  async update(id: string, data: UpdateLeadRequest) {
    const store = await getMockStore();
    const lead = store.leads.find((l) => l.id === id && !l.deletedAt);
    if (!lead) throw new NotFoundError('Lead', id);
    Object.assign(lead, { ...data, updatedAt: touch() });
    return lead;
  }

  async softDelete(id: string) {
    const store = await getMockStore();
    const lead = store.leads.find((l) => l.id === id && !l.deletedAt);
    if (!lead) throw new NotFoundError('Lead', id);
    lead.deletedAt = touch();
    lead.updatedAt = lead.deletedAt;
  }
}

class MockActivityRepository implements ActivityRepository {
  async listRecent(limit: number, propertyId?: string | null) {
    const store = await getMockStore();
    let items = store.activities.filter((a) => !a.deletedAt);
    if (propertyId) {
      items = items.filter((a) => a.propertyId === propertyId || a.propertyId == null);
    }
    return [...items]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  }

  async create(data: {
    type: string;
    message: string;
    actorId: string | null;
    entityType: string;
    entityId: string;
    propertyId: string | null;
  }) {
    const store = await getMockStore();
    const stamp = touch();
    const activity = {
      id: newId(),
      ...data,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    };
    store.activities.unshift(activity);
    return activity;
  }
}

class MockSessionRepository implements SessionRepository {
  async create(session: Omit<RefreshSession, 'id'> & { id?: string }) {
    const store = await getMockStore();
    const full: RefreshSession = {
      id: session.id ?? newId(),
      userId: session.userId,
      tokenHash: session.tokenHash,
      expiresAt: session.expiresAt,
      revokedAt: session.revokedAt,
    };
    store.refreshSessions.push(full);
    return full;
  }

  async findByTokenHash(tokenHash: string) {
    const store = await getMockStore();
    return (
      store.refreshSessions.find((s) => s.tokenHash === tokenHash && !s.revokedAt) ?? null
    );
  }

  async revoke(id: string) {
    const store = await getMockStore();
    const session = store.refreshSessions.find((s) => s.id === id);
    if (session) session.revokedAt = touch();
  }

  async revokeAllForUser(userId: string) {
    const store = await getMockStore();
    const stamp = touch();
    for (const s of store.refreshSessions) {
      if (s.userId === userId && !s.revokedAt) s.revokedAt = stamp;
    }
  }
}

export function createMockRepositories(): DataRepositories {
  return {
    users: new MockUserRepository(),
    properties: new MockPropertyRepository(),
    guests: new MockGuestRepository(),
    reservations: new MockReservationRepository(),
    leads: new MockLeadRepository(),
    activities: new MockActivityRepository(),
    sessions: new MockSessionRepository(),
  };
}
