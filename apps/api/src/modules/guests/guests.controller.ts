import type { Request, Response } from 'express';
import { paramId } from '../../shared/utils/params.js';
import { parsePagination, sendData } from '../../shared/utils/response.js';
import { guestsService } from './guests.service.js';

export class GuestsController {
  async list(req: Request, res: Response) {
    const { page, limit } = parsePagination(req.query as { page?: string; limit?: string });
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const result = await guestsService.list(req.user!, page, limit, search);
    return sendData(res, result.items, 200, result.meta);
  }

  async get(req: Request, res: Response) {
    const guest = await guestsService.getById(req.user!, paramId(req.params.id));
    return sendData(res, guest);
  }

  async create(req: Request, res: Response) {
    const guest = await guestsService.create(req.user!, req.body);
    return sendData(res, guest, 201);
  }

  async update(req: Request, res: Response) {
    const guest = await guestsService.update(req.user!, paramId(req.params.id), req.body);
    return sendData(res, guest);
  }
}

export const guestsController = new GuestsController();
