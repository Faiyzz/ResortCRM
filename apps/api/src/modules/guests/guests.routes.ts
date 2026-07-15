import { Router } from 'express';
import { PERMISSIONS } from '@crm/types';
import { authorize } from '../../shared/middleware/authorize.js';
import { validateBody } from '../../shared/middleware/validate.js';
import { authenticate } from '../auth/index.js';
import { guestsController } from './guests.controller.js';
import { createGuestSchema, updateGuestSchema } from './guests.dto.js';

export const guestsRouter = Router();

guestsRouter.use(authenticate);

guestsRouter.get('/', authorize(PERMISSIONS.GUESTS_READ), (req, res, next) => {
  guestsController.list(req, res).catch(next);
});

guestsRouter.get('/:id', authorize(PERMISSIONS.GUESTS_READ), (req, res, next) => {
  guestsController.get(req, res).catch(next);
});

guestsRouter.post(
  '/',
  authorize(PERMISSIONS.GUESTS_WRITE),
  validateBody(createGuestSchema),
  (req, res, next) => {
    guestsController.create(req, res).catch(next);
  },
);

guestsRouter.patch(
  '/:id',
  authorize(PERMISSIONS.GUESTS_WRITE),
  validateBody(updateGuestSchema),
  (req, res, next) => {
    guestsController.update(req, res).catch(next);
  },
);
