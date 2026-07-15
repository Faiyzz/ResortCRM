import type { Request, Response } from 'express';
import { paramId } from '../../shared/utils/params.js';
import { parsePagination, sendData } from '../../shared/utils/response.js';
import { propertiesService } from './properties.service.js';

export class PropertiesController {
  async list(req: Request, res: Response) {
    const { page, limit } = parsePagination(req.query as { page?: string; limit?: string });
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const result = await propertiesService.list(req.user!, page, limit, search);
    return sendData(res, result.items, 200, result.meta);
  }

  async get(req: Request, res: Response) {
    const item = await propertiesService.getById(req.user!, paramId(req.params.id));
    return sendData(res, item);
  }

  async update(req: Request, res: Response) {
    const item = await propertiesService.update(req.user!, paramId(req.params.id), req.body);
    return sendData(res, item);
  }
}

export const propertiesController = new PropertiesController();
