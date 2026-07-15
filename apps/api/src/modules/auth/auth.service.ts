import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { AuthUser, LoginRequest, LoginResponse } from '@crm/types';
import { env } from '../../config/env.js';
import { getRepositories } from '../../shared/data/data-source.js';
import { getMockStore } from '../../shared/data/mock-store.js';
import {
  AppError,
  ForbiddenError,
  UnauthorizedError,
  ValidationError,
} from '../../shared/errors/app-error.js';

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

interface AccessPayload {
  sub: string;
  role: AuthUser['role'];
  type: 'access';
}

interface RefreshPayload {
  sub: string;
  sid: string;
  type: 'refresh';
}

function toAuthUser(user: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: AuthUser['role'];
  propertyId: string | null;
  isActive: boolean;
}): AuthUser {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    propertyId: user.propertyId,
  };
}

function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function parseDurationMs(ttl: string): number {
  const match = /^(\d+)([smhd])$/.exec(ttl);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const value = Number(match[1]);
  const unit = match[2];
  const mult = unit === 's' ? 1000 : unit === 'm' ? 60_000 : unit === 'h' ? 3_600_000 : 86_400_000;
  return value * mult;
}

export class AuthService {
  async login(dto: LoginRequest): Promise<{ result: LoginResponse; refreshToken: string }> {
    const email = dto.email.trim().toLowerCase();
    if (!email || !dto.password) {
      throw new ValidationError('Email and password are required');
    }

    const store = await getMockStore();
    const attemptKey = email;
    const attempt = store.loginAttempts.get(attemptKey);
    if (attempt?.lockedUntil && attempt.lockedUntil > Date.now()) {
      throw new AppError('ACCOUNT_LOCKED', 'Too many failed attempts. Try again later.', 429);
    }

    const repos = getRepositories();
    const user = await repos.users.findByEmail(email);

    if (!user || !user.isActive) {
      await this.recordFailure(attemptKey);
      throw new UnauthorizedError('Invalid email or password');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      await this.recordFailure(attemptKey);
      throw new UnauthorizedError('Invalid email or password');
    }

    store.loginAttempts.delete(attemptKey);

    const authUser = toAuthUser(user);
    const accessToken = this.signAccess(authUser);
    const { refreshToken } = await this.issueRefresh(user.id);

    return {
      result: { accessToken, user: authUser },
      refreshToken,
    };
  }

  async refresh(refreshToken: string | undefined): Promise<{ result: LoginResponse; refreshToken: string }> {
    if (!refreshToken) throw new UnauthorizedError('Refresh token missing');

    let payload: RefreshPayload;
    try {
      payload = jwt.verify(refreshToken, env.jwtRefreshSecret) as RefreshPayload;
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }

    if (payload.type !== 'refresh') throw new UnauthorizedError('Invalid refresh token');

    const repos = getRepositories();
    const session = await repos.sessions.findByTokenHash(hashToken(refreshToken));
    if (!session || session.id !== payload.sid) {
      throw new UnauthorizedError('Refresh session revoked');
    }
    if (new Date(session.expiresAt).getTime() < Date.now()) {
      throw new UnauthorizedError('Refresh session expired');
    }

    const user = await repos.users.findById(payload.sub);
    if (!user || !user.isActive) throw new ForbiddenError('User inactive');

    await repos.sessions.revoke(session.id);

    const authUser = toAuthUser(user);
    const accessToken = this.signAccess(authUser);
    const next = await this.issueRefresh(user.id);

    return {
      result: { accessToken, user: authUser },
      refreshToken: next.refreshToken,
    };
  }

  async logout(refreshToken: string | undefined) {
    if (!refreshToken) return;
    const repos = getRepositories();
    const session = await repos.sessions.findByTokenHash(hashToken(refreshToken));
    if (session) await repos.sessions.revoke(session.id);
  }

  async me(userId: string): Promise<AuthUser> {
    const repos = getRepositories();
    const user = await repos.users.findById(userId);
    if (!user || !user.isActive) throw new UnauthorizedError();
    return toAuthUser(user);
  }

  verifyAccessToken(token: string): AuthUser & { sub: string } {
    try {
      const payload = jwt.verify(token, env.jwtAccessSecret) as AccessPayload;
      if (payload.type !== 'access') throw new UnauthorizedError();
      return { sub: payload.sub, id: payload.sub, role: payload.role } as AuthUser & { sub: string };
    } catch {
      throw new UnauthorizedError('Invalid access token');
    }
  }

  private signAccess(user: AuthUser) {
    const payload: AccessPayload = {
      sub: user.id,
      role: user.role,
      type: 'access',
    };
    return jwt.sign(payload, env.jwtAccessSecret, { expiresIn: env.accessTokenTtl } as jwt.SignOptions);
  }

  private async issueRefresh(userId: string) {
    const repos = getRepositories();
    const sid = crypto.randomUUID();
    const payload: RefreshPayload = { sub: userId, sid, type: 'refresh' };
    const refreshToken = jwt.sign(payload, env.jwtRefreshSecret, {
      expiresIn: env.refreshTokenTtl,
    } as jwt.SignOptions);

    const expiresAt = new Date(Date.now() + parseDurationMs(env.refreshTokenTtl)).toISOString();
    await repos.sessions.create({
      id: sid,
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt,
      revokedAt: null,
    });

    return { refreshToken };
  }

  private async recordFailure(key: string) {
    const store = await getMockStore();
    const current = store.loginAttempts.get(key) ?? { count: 0 };
    current.count += 1;
    if (current.count >= MAX_ATTEMPTS) {
      current.lockedUntil = Date.now() + LOCKOUT_MS;
    }
    store.loginAttempts.set(key, current);
  }
}

export const authService = new AuthService();
