import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '8083', 10),
  
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
    anomalyTopic: 'telemetry.anomaly'
  },
  
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379/1',
  
  slack: {
    webhookUrl: process.env.SLACK_WEBHOOK || ''
  },
  
  email: {
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: parseInt(process.env.SMTP_PORT || '2525', 10),
    user: process.env.SMTP_USERNAME || '',
    pass: process.env.SMTP_PASSWORD || '',
    from: process.env.FROM_EMAIL || 'alerts@smartcampus.edu',
    adminEmails: (process.env.ADMIN_EMAILS || 'admin@smartcampus.edu').split(',')
  },
  
  alertEngine: {
    cooldownMinutes: parseInt(process.env.COOLDOWN_MINUTES || '15', 10),
    escalationIntervalMs: parseInt(process.env.ESCALATION_INTERVAL || '300000', 10)
  }
};
