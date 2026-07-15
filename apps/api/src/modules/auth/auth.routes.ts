import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validateBody } from '../../shared/middleware/validate.js';
import { authenticate } from './authenticate.middleware.js';
import { authController } from './auth.controller.js';
import { loginSchema } from './auth.dto.js';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: { code: 'RATE_LIMITED', message: 'Too many login attempts' },
  },
});

export const authRouter = Router();

authRouter.post('/login', loginLimiter, validateBody(loginSchema), (req, res, next) => {
  authController.login(req, res).catch(next);
});

authRouter.post('/refresh', (req, res, next) => {
  authController.refresh(req, res).catch(next);
});

authRouter.post('/logout', (req, res, next) => {
  authController.logout(req, res).catch(next);
});

authRouter.get('/me', authenticate, (req, res, next) => {
  authController.me(req, res).catch(next);
});
