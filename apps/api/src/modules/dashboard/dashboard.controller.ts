import type { Request, Response } from 'express';
import { sendData } from '../../shared/utils/response.js';
import { dashboardService } from './dashboard.service.js';

export class DashboardController {
  async summary(req: Request, res: Response) {
    const data = await dashboardService.summary(req.user!);
    return sendData(res, data);
  }
}

export const dashboardController = new DashboardController();
