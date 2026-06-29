import { Redis } from 'ioredis';
import { config } from '../config/constants';
import { logger } from '../utils/logger';

export const redis = new Redis(config.redisUrl, {
  maxRetriesPerRequest: null
});

redis.on('error', (err) => {
  logger.error(`Redis error: ${err.message}`);
});

redis.on('connect', () => {
  logger.info('Connected to Redis for Dashboard Cache');
});
