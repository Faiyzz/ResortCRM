import type { NextFunction, Request, Response } from 'express';
import { getRepositories } from '../../shared/data/data-source.js';
import { UnauthorizedError } from '../../shared/errors/app-error.js';
import { authService } from './auth.service.js';

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new UnauthorizedError();
    }
    const token = header.slice(7);
    const payload = authService.verifyAccessToken(token);
    const repos = getRepositories();
    const user = await repos.users.findById(payload.sub);
    if (!user || !user.isActive) throw new UnauthorizedError();
    req.user = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      propertyId: user.propertyId,
    };
    req.accessToken = token;
    next();
  } catch (err) {
    next(err);
  }
}
