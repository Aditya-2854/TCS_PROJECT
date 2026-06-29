import './tracing';
import http from 'http';
import app from './app';
import { config } from './config/constants';
import { logger } from './utils/logger';
import { initWebSocket } from './websocket/socket';
import { startKafkaConsumer, stopKafkaConsumer } from './kafka/consumer';
import { redis } from './redis/client';

const startServer = async () => {
  try {
    const server = http.createServer(app);

    // Initialize WebSockets
    initWebSocket(server);

    // Start Kafka Consumer
    await startKafkaConsumer();

    // Start HTTP Server
    server.listen(config.port, () => {
      logger.info(`Dashboard Service running on port ${config.port} in ${config.env} mode`);
    });

    // Graceful Shutdown
    const shutdown = async () => {
      logger.info('Shutting down gracefully...');
      await stopKafkaConsumer();
      redis.disconnect();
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
