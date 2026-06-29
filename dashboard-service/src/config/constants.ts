import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '8084', 10),
  
  jwtSecret: process.env.JWT_SECRET || 'super_secret_jwt_key_123',
  
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
    ingestedTopic: 'telemetry.ingested',
    anomalyTopic: 'telemetry.anomaly'
  },
  
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379/2',
  
  services: {
    device: process.env.DEVICE_SERVICE_URL || 'http://localhost:8080',
    ingestion: process.env.INGESTION_SERVICE_URL || 'http://localhost:8081',
    analytics: process.env.ANALYTICS_SERVICE_URL || 'http://localhost:8082',
    alerting: process.env.ALERTING_SERVICE_URL || 'http://localhost:8083',
  }
};
