import app from './app';
import { config } from './config/constants';
import { logger } from './utils/logger';
import { startKafkaConsumer, stopKafkaConsumer } from './kafka/consumer';
import { startKafkaProducer } from './kafka/producer';
import { escalationScheduler } from './services/EscalationScheduler';
import { prisma } from './repositories/db';

const startServer = async () => {
  try {
    // 1. Connect to DB
    await prisma.$connect();
    logger.info('Connected to PostgreSQL Database');

    // 2. Start Kafka Consumer & Producer
    await startKafkaConsumer();
    await startKafkaProducer();

    // 3. Start Escalation Scheduler
    escalationScheduler.start();

    // 4. Start HTTP Server
    const server = app.listen(config.port, () => {
      logger.info(`Alerting Service running on port ${config.port} in ${config.env} mode`);
    });

    // Graceful Shutdown
    const shutdown = async () => {
      logger.info('Shutting down gracefully...');
      escalationScheduler.stop();
      await stopKafkaConsumer();
      await prisma.$disconnect();
      server.close(() => {
        logger.info('HTTP Server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

  } catch (error: any) {
    logger.error(`Fatal Error during startup: ${error.message}`);
    process.exit(1);
  }
};

startServer();
