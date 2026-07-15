import type { Request, Response } from 'express';
import { paramId } from '../../shared/utils/params.js';
import { parsePagination, sendData } from '../../shared/utils/response.js';
import { leadsService } from './leads.service.js';

export class LeadsController {
  async list(req: Request, res: Response) {
    const { page, limit } = parsePagination(req.query as { page?: string; limit?: string });
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const stage = typeof req.query.stage === 'string' ? req.query.stage : undefined;
    const result = await leadsService.list(req.user!, page, limit, search, stage);
    return sendData(res, result.items, 200, result.meta);
  }

  async get(req: Request, res: Response) {
    const item = await leadsService.getById(req.user!, paramId(req.params.id));
    return sendData(res, item);
  }

  async create(req: Request, res: Response) {
    const item = await leadsService.create(req.user!, req.body);
    return sendData(res, item, 201);
  }

  async update(req: Request, res: Response) {
    const item = await leadsService.update(req.user!, paramId(req.params.id), req.body);
    return sendData(res, item);
  }

  async remove(req: Request, res: Response) {
    await leadsService.remove(req.user!, paramId(req.params.id));
    return res.status(204).send();
  }
}

export const leadsController = new LeadsController();
