import { Router } from 'express';
import { PERMISSIONS } from '@crm/types';
import { authorize } from '../../shared/middleware/authorize.js';
import { validateBody } from '../../shared/middleware/validate.js';
import { authenticate } from '../auth/index.js';
import { usersController } from './users.controller.js';
import { createUserSchema, updateUserSchema } from './users.dto.js';

export const usersRouter = Router();

usersRouter.use(authenticate);

usersRouter.get('/', authorize(PERMISSIONS.TEAM_READ), (req, res, next) => {
  usersController.list(req, res).catch(next);
});

usersRouter.get('/:id', authorize(PERMISSIONS.TEAM_READ), (req, res, next) => {
  usersController.get(req, res).catch(next);
});

usersRouter.post(
  '/',
  authorize(PERMISSIONS.TEAM_WRITE),
  validateBody(createUserSchema),
  (req, res, next) => {
    usersController.create(req, res).catch(next);
  },
);

usersRouter.patch(
  '/:id',
  authorize(PERMISSIONS.TEAM_WRITE),
  validateBody(updateUserSchema),
  (req, res, next) => {
    usersController.update(req, res).catch(next);
  },
);
