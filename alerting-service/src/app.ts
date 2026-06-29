import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import alertRoutes from './routes/alertRoutes';
import { prisma } from './repositories/db';
import { redis } from './utils/redis';
import promBundle from 'express-prom-bundle';

const app = express();

const metricsMiddleware = promBundle({ includeMethod: true, includePath: true, includeStatusCode: true });
app.use(metricsMiddleware as any);

// Security and utility middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/alerts', alertRoutes);

// Health check endpoint
app.get('/health', async (req, res) => {
  let dbStatus = false;
  let redisStatus = false;
  
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = true;
  } catch (e) {}

  try {
    if (redis.status === 'ready') redisStatus = true;
  } catch (e) {}

  res.json({
    status: 'ok',
    database: dbStatus,
    redis: redisStatus,
    timestamp: new Date().toISOString()
  });
});

export default app;
