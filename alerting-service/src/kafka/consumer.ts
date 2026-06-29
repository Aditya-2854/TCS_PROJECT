import { Kafka } from 'kafkajs';
import { config } from '../config/constants';
import { AlertRuleEngine } from '../services/AlertRuleEngine';
import { logger } from '../utils/logger';

const kafka = new Kafka({
  clientId: 'alerting-service',
  brokers: config.kafka.brokers
});

const consumer = kafka.consumer({ groupId: 'alerting-service-group' });

export const startKafkaConsumer = async () => {
  try {
    await consumer.connect();
    logger.info('Kafka Consumer connected');
    
    await consumer.subscribe({ topic: config.kafka.anomalyTopic, fromBeginning: false });
    
    await consumer.run({
      autoCommit: false, // Manual commit for reliability
      eachMessage: async ({ topic, partition, message }) => {
        if (!message.value) return;
        
        try {
          let payload = JSON.parse(message.value.toString());
          
          if (payload.event_type === 'alert.triggered' && payload.data) {
            payload = payload.data;
          }
          
          logger.info(`Received anomaly event from partition ${partition}`);
          
          await AlertRuleEngine.evaluate(payload);
          
          // Commit offset only after successful processing
          await consumer.commitOffsets([
            { topic, partition, offset: (BigInt(message.offset) + 1n).toString() }
          ]);
        } catch (err: any) {
          logger.error(`Failed to process Kafka message: ${err.message}`);
          // Depending on failure policy, we could throw to trigger retry or dead-letter queue
        }
      }
    });
  } catch (error: any) {
    logger.error(`Error connecting Kafka Consumer: ${error.message}`);
    setTimeout(startKafkaConsumer, 5000); // Retry connection
  }
};

export const stopKafkaConsumer = async () => {
  await consumer.disconnect();
  logger.info('Kafka Consumer disconnected');
};
