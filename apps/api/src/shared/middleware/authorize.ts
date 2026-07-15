import type { NextFunction, Request, Response } from 'express';
import type { AuthUser, Permission } from '@crm/types';
import { hasAllPermissions, hasAnyPermission } from '@crm/types';
import { ForbiddenError, UnauthorizedError } from '../errors/app-error.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      accessToken?: string;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(new UnauthorizedError());
  }
  return next();
}

export function authorize(...permissions: Permission[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }
    if (!hasAllPermissions(req.user.role, permissions)) {
      return next(new ForbiddenError());
    }
    return next();
  };
}

export function authorizeAny(...permissions: Permission[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }
    if (!hasAnyPermission(req.user.role, permissions)) {
      return next(new ForbiddenError());
    }
    return next();
  };
}
