import { Router } from 'express';
import { PERMISSIONS } from '@crm/types';
import { authorize } from '../../shared/middleware/authorize.js';
import { validateBody } from '../../shared/middleware/validate.js';
import { authenticate } from '../auth/index.js';
import { propertiesController } from './properties.controller.js';
import { updatePropertySchema } from './properties.dto.js';

export const propertiesRouter = Router();

propertiesRouter.use(authenticate);

propertiesRouter.get('/', authorize(PERMISSIONS.PROPERTIES_READ), (req, res, next) => {
  propertiesController.list(req, res).catch(next);
});

propertiesRouter.get('/:id', authorize(PERMISSIONS.PROPERTIES_READ), (req, res, next) => {
  propertiesController.get(req, res).catch(next);
});

propertiesRouter.patch(
  '/:id',
  authorize(PERMISSIONS.PROPERTIES_WRITE),
  validateBody(updatePropertySchema),
  (req, res, next) => {
    propertiesController.update(req, res).catch(next);
  },
);
