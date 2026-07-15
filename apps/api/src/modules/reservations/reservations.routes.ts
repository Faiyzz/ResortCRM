import { Router } from 'express';
import { PERMISSIONS } from '@crm/types';
import { authorize } from '../../shared/middleware/authorize.js';
import { validateBody } from '../../shared/middleware/validate.js';
import { authenticate } from '../auth/index.js';
import { reservationsController } from './reservations.controller.js';
import { createReservationSchema, updateReservationSchema } from './reservations.dto.js';

export const reservationsRouter = Router();

reservationsRouter.use(authenticate);

reservationsRouter.get('/', authorize(PERMISSIONS.RESERVATIONS_READ), (req, res, next) => {
  reservationsController.list(req, res).catch(next);
});

reservationsRouter.get('/:id', authorize(PERMISSIONS.RESERVATIONS_READ), (req, res, next) => {
  reservationsController.get(req, res).catch(next);
});

reservationsRouter.post(
  '/',
  authorize(PERMISSIONS.RESERVATIONS_WRITE),
  validateBody(createReservationSchema),
  (req, res, next) => {
    reservationsController.create(req, res).catch(next);
  },
);

reservationsRouter.patch(
  '/:id',
  authorize(PERMISSIONS.RESERVATIONS_WRITE),
  validateBody(updateReservationSchema),
  (req, res, next) => {
    reservationsController.update(req, res).catch(next);
  },
);

reservationsRouter.post(
  '/:id/check-in',
  authorize(PERMISSIONS.RESERVATIONS_CHECKIN),
  (req, res, next) => {
    reservationsController.checkIn(req, res).catch(next);
  },
);

reservationsRouter.post(
  '/:id/check-out',
  authorize(PERMISSIONS.RESERVATIONS_CHECKIN),
  (req, res, next) => {
    reservationsController.checkOut(req, res).catch(next);
  },
);
