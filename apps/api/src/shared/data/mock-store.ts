import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import {
  GUEST_TIERS,
  LEAD_STAGES,
  PROPERTY_STATUSES,
  RESERVATION_STATUSES,
  ROLES,
  type Activity,
  type Guest,
  type Lead,
  type Property,
  type Reservation,
  type Role,
} from '@crm/types';

export interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: Role;
  propertyId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface RefreshSession {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  revokedAt: string | null;
}

export interface MockStore {
  users: StoredUser[];
  properties: Property[];
  guests: Guest[];
  reservations: Reservation[];
  leads: Lead[];
  activities: Activity[];
  refreshSessions: RefreshSession[];
  loginAttempts: Map<string, { count: number; lockedUntil?: number }>;
}

function nowIso() {
  return new Date().toISOString();
}

function daysFromNow(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function hoursAgo(hours: number) {
  const d = new Date();
  d.setHours(d.getHours() - hours);
  return d.toISOString();
}

export async function createSeedStore(): Promise<MockStore> {
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const stamp = nowIso();

  const lagoonId = uuidv4();
  const ridgeId = uuidv4();
  const bayId = uuidv4();

  const directorId = uuidv4();
  const managerId = uuidv4();
  const salesId = uuidv4();
  const deskId = uuidv4();

  const properties: Property[] = [
    {
      id: lagoonId,
      name: 'Lagoon Villas',
      code: 'LAG',
      location: 'North Shore',
      unitCount: 48,
      status: PROPERTY_STATUSES.ACTIVE,
      description: 'Overwater and beach villas with lagoon access.',
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: ridgeId,
      name: 'Cedar Ridge Lodge',
      code: 'CRD',
      location: 'Mountain Ridge',
      unitCount: 72,
      status: PROPERTY_STATUSES.ACTIVE,
      description: 'Alpine lodge suites and spa residences.',
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: bayId,
      name: 'Coral Bay Suites',
      code: 'CBA',
      location: 'Coral Bay',
      unitCount: 36,
      status: PROPERTY_STATUSES.SEASONAL,
      description: 'Seasonal oceanfront suites and event pavilion.',
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
  ];

  const users: StoredUser[] = [
    {
      id: directorId,
      email: 'director@resort.local',
      passwordHash,
      firstName: 'Ava',
      lastName: 'Moreau',
      role: ROLES.DIRECTOR,
      propertyId: null,
      isActive: true,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: managerId,
      email: 'manager@resort.local',
      passwordHash,
      firstName: 'Noah',
      lastName: 'Keller',
      role: ROLES.RESORT_MANAGER,
      propertyId: lagoonId,
      isActive: true,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: salesId,
      email: 'sales@resort.local',
      passwordHash,
      firstName: 'Mia',
      lastName: 'Chen',
      role: ROLES.SALES_MANAGER,
      propertyId: lagoonId,
      isActive: true,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: deskId,
      email: 'frontdesk@resort.local',
      passwordHash,
      firstName: 'Leo',
      lastName: 'Santos',
      role: ROLES.FRONT_DESK,
      propertyId: lagoonId,
      isActive: true,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
  ];

  const guestDefs = [
    { first: 'Elena', last: 'Vargas', email: 'elena.vargas@email.com', tier: GUEST_TIERS.VIP, nation: 'Spain', stays: 12, ltv: 48200 },
    { first: 'James', last: 'Whitaker', email: 'j.whitaker@email.com', tier: GUEST_TIERS.PREFERRED, nation: 'USA', stays: 5, ltv: 12800 },
    { first: 'Priya', last: 'Nair', email: 'priya.nair@email.com', tier: GUEST_TIERS.STANDARD, nation: 'India', stays: 2, ltv: 3400 },
    { first: 'Hiro', last: 'Tanaka', email: 'hiro.tanaka@email.com', tier: GUEST_TIERS.VIP, nation: 'Japan', stays: 8, ltv: 31500 },
    { first: 'Sofia', last: 'Rossi', email: 'sofia.rossi@email.com', tier: GUEST_TIERS.PREFERRED, nation: 'Italy', stays: 4, ltv: 9600 },
    { first: 'Omar', last: 'Hassan', email: 'omar.hassan@email.com', tier: GUEST_TIERS.STANDARD, nation: 'UAE', stays: 1, ltv: 2100 },
    { first: 'Claire', last: 'Dubois', email: 'claire.dubois@email.com', tier: GUEST_TIERS.VIP, nation: 'France', stays: 15, ltv: 67200 },
    { first: 'Marcus', last: 'Reed', email: 'marcus.reed@email.com', tier: GUEST_TIERS.PREFERRED, nation: 'UK', stays: 3, ltv: 7800 },
  ] as const;

  const guests: Guest[] = guestDefs.map((g, i) => ({
    id: uuidv4(),
    firstName: g.first,
    lastName: g.last,
    email: g.email,
    phone: `+1-555-01${String(i).padStart(2, '0')}`,
    tier: g.tier,
    nationality: g.nation,
    notes: i % 2 === 0 ? 'Prefers quiet villa wing.' : '',
    propertyId: i % 3 === 0 ? ridgeId : lagoonId,
    totalStays: g.stays,
    lifetimeValue: g.ltv,
    createdAt: stamp,
    updatedAt: stamp,
    deletedAt: null,
  }));

  const reservations: Reservation[] = [
    {
      id: uuidv4(),
      confirmationCode: 'RSV-1001',
      guestId: guests[0]!.id,
      propertyId: lagoonId,
      unitLabel: 'Villa 12',
      checkIn: daysFromNow(0),
      checkOut: daysFromNow(4),
      status: RESERVATION_STATUSES.CONFIRMED,
      adults: 2,
      children: 0,
      totalAmount: 4800,
      currency: 'USD',
      notes: 'Anniversary stay — champagne on arrival.',
      assignedToId: deskId,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: uuidv4(),
      confirmationCode: 'RSV-1002',
      guestId: guests[1]!.id,
      propertyId: lagoonId,
      unitLabel: 'Villa 07',
      checkIn: daysFromNow(-2),
      checkOut: daysFromNow(1),
      status: RESERVATION_STATUSES.CHECKED_IN,
      adults: 2,
      children: 1,
      totalAmount: 3200,
      currency: 'USD',
      notes: '',
      assignedToId: deskId,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: uuidv4(),
      confirmationCode: 'RSV-1003',
      guestId: guests[3]!.id,
      propertyId: ridgeId,
      unitLabel: 'Suite 204',
      checkIn: daysFromNow(0),
      checkOut: daysFromNow(3),
      status: RESERVATION_STATUSES.CONFIRMED,
      adults: 1,
      children: 0,
      totalAmount: 2100,
      currency: 'USD',
      notes: 'Late arrival flight.',
      assignedToId: null,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: uuidv4(),
      confirmationCode: 'RSV-1004',
      guestId: guests[6]!.id,
      propertyId: lagoonId,
      unitLabel: 'Villa 03',
      checkIn: daysFromNow(-5),
      checkOut: daysFromNow(0),
      status: RESERVATION_STATUSES.CHECKED_IN,
      adults: 2,
      children: 0,
      totalAmount: 6500,
      currency: 'USD',
      notes: 'VIP — butler requested.',
      assignedToId: managerId,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: uuidv4(),
      confirmationCode: 'RSV-1005',
      guestId: guests[4]!.id,
      propertyId: bayId,
      unitLabel: 'Suite 11',
      checkIn: daysFromNow(7),
      checkOut: daysFromNow(12),
      status: RESERVATION_STATUSES.INQUIRY,
      adults: 4,
      children: 2,
      totalAmount: 8900,
      currency: 'USD',
      notes: 'Family reunion quote.',
      assignedToId: salesId,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: uuidv4(),
      confirmationCode: 'RSV-1006',
      guestId: guests[2]!.id,
      propertyId: lagoonId,
      unitLabel: 'Villa 18',
      checkIn: daysFromNow(-10),
      checkOut: daysFromNow(-6),
      status: RESERVATION_STATUSES.CHECKED_OUT,
      adults: 2,
      children: 0,
      totalAmount: 2400,
      currency: 'USD',
      notes: '',
      assignedToId: deskId,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
  ];

  const leads: Lead[] = [
    {
      id: uuidv4(),
      title: 'Corporate retreat — Meridian Holdings',
      contactName: 'Rachel Kim',
      contactEmail: 'rachel.kim@meridian.com',
      contactPhone: '+1-555-2201',
      stage: LEAD_STAGES.PROPOSAL,
      source: 'Referral',
      estimatedValue: 45000,
      propertyId: ridgeId,
      ownerId: salesId,
      notes: 'Need 20 suites + meeting pavilion for Q3.',
      expectedCloseDate: daysFromNow(21),
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: uuidv4(),
      title: 'Wedding week — Alvarez / Park',
      contactName: 'Daniel Park',
      contactEmail: 'd.park@email.com',
      contactPhone: '+1-555-2202',
      stage: LEAD_STAGES.QUALIFIED,
      source: 'Website',
      estimatedValue: 28000,
      propertyId: lagoonId,
      ownerId: salesId,
      notes: 'Ceremony on beach; 40 guests.',
      expectedCloseDate: daysFromNow(35),
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: uuidv4(),
      title: 'Travel agent block — Horizon Escapes',
      contactName: 'Tina Lopez',
      contactEmail: 'tina@horizonescapes.com',
      contactPhone: '+1-555-2203',
      stage: LEAD_STAGES.CONTACTED,
      source: 'Partner',
      estimatedValue: 16000,
      propertyId: bayId,
      ownerId: salesId,
      notes: 'Seasonal allotment inquiry.',
      expectedCloseDate: daysFromNow(14),
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: uuidv4(),
      title: 'Honeymoon suite package',
      contactName: 'Amelia Grant',
      contactEmail: 'amelia.grant@email.com',
      contactPhone: '+1-555-2204',
      stage: LEAD_STAGES.NEW,
      source: 'Instagram',
      estimatedValue: 5200,
      propertyId: lagoonId,
      ownerId: null,
      notes: '',
      expectedCloseDate: null,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
    {
      id: uuidv4(),
      title: 'Wellness retreat — Lumina Studio',
      contactName: 'Sara Okonkwo',
      contactEmail: 'sara@luminastudio.co',
      contactPhone: '+1-555-2205',
      stage: LEAD_STAGES.WON,
      source: 'Event',
      estimatedValue: 22000,
      propertyId: ridgeId,
      ownerId: salesId,
      notes: 'Closed — deposit received.',
      expectedCloseDate: daysFromNow(-3),
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    },
  ];

  const activities: Activity[] = [
    {
      id: uuidv4(),
      type: 'RESERVATION_CONFIRMED',
      message: 'Reservation RSV-1001 confirmed for Elena Vargas',
      actorId: salesId,
      entityType: 'reservation',
      entityId: reservations[0]!.id,
      propertyId: lagoonId,
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(2),
      deletedAt: null,
    },
    {
      id: uuidv4(),
      type: 'LEAD_UPDATED',
      message: 'Lead Meridian Holdings moved to Proposal',
      actorId: salesId,
      entityType: 'lead',
      entityId: leads[0]!.id,
      propertyId: ridgeId,
      createdAt: hoursAgo(5),
      updatedAt: hoursAgo(5),
      deletedAt: null,
    },
    {
      id: uuidv4(),
      type: 'CHECK_IN',
      message: 'James Whitaker checked into Villa 07',
      actorId: deskId,
      entityType: 'reservation',
      entityId: reservations[1]!.id,
      propertyId: lagoonId,
      createdAt: hoursAgo(28),
      updatedAt: hoursAgo(28),
      deletedAt: null,
    },
    {
      id: uuidv4(),
      type: 'GUEST_UPDATED',
      message: 'Claire Dubois upgraded to VIP butler package',
      actorId: managerId,
      entityType: 'guest',
      entityId: guests[6]!.id,
      propertyId: lagoonId,
      createdAt: hoursAgo(40),
      updatedAt: hoursAgo(40),
      deletedAt: null,
    },
  ];

  return {
    users,
    properties,
    guests,
    reservations,
    leads,
    activities,
    refreshSessions: [],
    loginAttempts: new Map(),
  };
}

let storePromise: Promise<MockStore> | null = null;

export function getMockStore(): Promise<MockStore> {
  if (!storePromise) {
    storePromise = createSeedStore();
  }
  return storePromise;
}

export function newId() {
  return uuidv4();
}

export function touch() {
  return nowIso();
}
