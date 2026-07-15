import type { Request, Response } from 'express';
import { env } from '../../config/env.js';
import { sendData } from '../../shared/utils/response.js';
import { authService } from './auth.service.js';

const REFRESH_COOKIE = 'refreshToken';

function setRefreshCookie(res: Response, token: string) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'strict',
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'strict',
    path: '/api/auth',
  });
}

export class AuthController {
  async login(req: Request, res: Response) {
    const { result, refreshToken } = await authService.login(req.body);
    setRefreshCookie(res, refreshToken);
    return sendData(res, result);
  }

  async refresh(req: Request, res: Response) {
    const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    const { result, refreshToken } = await authService.refresh(token);
    setRefreshCookie(res, refreshToken);
    return sendData(res, result);
  }

  async logout(req: Request, res: Response) {
    const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    await authService.logout(token);
    clearRefreshCookie(res);
    return sendData(res, { success: true });
  }

  async me(req: Request, res: Response) {
    const user = await authService.me(req.user!.id);
    return sendData(res, user);
  }
}

export const authController = new AuthController();
