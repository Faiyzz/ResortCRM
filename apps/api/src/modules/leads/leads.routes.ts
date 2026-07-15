import { Router } from 'express';
import { PERMISSIONS } from '@crm/types';
import { authorize } from '../../shared/middleware/authorize.js';
import { validateBody } from '../../shared/middleware/validate.js';
import { authenticate } from '../auth/index.js';
import { leadsController } from './leads.controller.js';
import { createLeadSchema, updateLeadSchema } from './leads.dto.js';

export const leadsRouter = Router();

leadsRouter.use(authenticate);

leadsRouter.get('/', authorize(PERMISSIONS.LEADS_READ), (req, res, next) => {
  leadsController.list(req, res).catch(next);
});

leadsRouter.get('/:id', authorize(PERMISSIONS.LEADS_READ), (req, res, next) => {
  leadsController.get(req, res).catch(next);
});

leadsRouter.post(
  '/',
  authorize(PERMISSIONS.LEADS_WRITE),
  validateBody(createLeadSchema),
  (req, res, next) => {
    leadsController.create(req, res).catch(next);
  },
);

leadsRouter.patch(
  '/:id',
  authorize(PERMISSIONS.LEADS_WRITE),
  validateBody(updateLeadSchema),
  (req, res, next) => {
    leadsController.update(req, res).catch(next);
  },
);

leadsRouter.delete('/:id', authorize(PERMISSIONS.LEADS_DELETE), (req, res, next) => {
  leadsController.remove(req, res).catch(next);
});
