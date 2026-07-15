import type { Request, Response } from 'express';
import { paramId } from '../../shared/utils/params.js';
import { parsePagination, sendData } from '../../shared/utils/response.js';
import { reservationsService } from './reservations.service.js';

export class ReservationsController {
  async list(req: Request, res: Response) {
    const { page, limit } = parsePagination(req.query as { page?: string; limit?: string });
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const result = await reservationsService.list(req.user!, page, limit, search, status);
    return sendData(res, result.items, 200, result.meta);
  }

  async get(req: Request, res: Response) {
    const item = await reservationsService.getById(req.user!, paramId(req.params.id));
    return sendData(res, item);
  }

  async create(req: Request, res: Response) {
    const item = await reservationsService.create(req.user!, req.body);
    return sendData(res, item, 201);
  }

  async update(req: Request, res: Response) {
    const item = await reservationsService.update(req.user!, paramId(req.params.id), req.body);
    return sendData(res, item);
  }

  async checkIn(req: Request, res: Response) {
    const item = await reservationsService.checkIn(req.user!, paramId(req.params.id));
    return sendData(res, item);
  }

  async checkOut(req: Request, res: Response) {
    const item = await reservationsService.checkOut(req.user!, paramId(req.params.id));
    return sendData(res, item);
  }
}

export const reservationsController = new ReservationsController();
