import { Router } from 'express';
import { PERMISSIONS } from '@crm/types';
import { authorize } from '../../shared/middleware/authorize.js';
import { authenticate } from '../auth/index.js';
import { dashboardController } from './dashboard.controller.js';

export const dashboardRouter = Router();

dashboardRouter.use(authenticate);

dashboardRouter.get('/summary', authorize(PERMISSIONS.DASHBOARD_READ), (req, res, next) => {
  dashboardController.summary(req, res).catch(next);
});
