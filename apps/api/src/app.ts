import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { authRouter } from './modules/auth/index.js';
import { dashboardRouter } from './modules/dashboard/index.js';
import { guestsRouter } from './modules/guests/index.js';
import { leadsRouter } from './modules/leads/index.js';
import { propertiesRouter } from './modules/properties/index.js';
import { reservationsRouter } from './modules/reservations/index.js';
import { usersRouter } from './modules/users/index.js';
import { getMockStore } from './shared/data/mock-store.js';
import { errorHandler } from './shared/middleware/error-handler.js';
import { logger } from './shared/utils/logger.js';

export async function createApp() {
  // Warm mock store (hashes passwords once at boot)
  await getMockStore();

  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientOrigin,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(morgan(env.isProd ? 'combined' : 'dev'));

  app.get('/api/health', (_req, res) => {
    res.json({ data: { status: 'ok', dataSource: env.dataSource } });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/guests', guestsRouter);
  app.use('/api/reservations', reservationsRouter);
  app.use('/api/leads', leadsRouter);
  app.use('/api/properties', propertiesRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/dashboard', dashboardRouter);

  app.use(errorHandler);

  return app;
}

export async function startServer() {
  const app = await createApp();
  app.listen(env.port, () => {
    logger.info('API listening', { port: env.port, dataSource: env.dataSource });
  });
}
