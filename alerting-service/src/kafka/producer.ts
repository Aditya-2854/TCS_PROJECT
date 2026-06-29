import { Kafka } from 'kafkajs';
import { config } from '../config/constants';
import { logger } from '../utils/logger';

const kafka = new Kafka({
  clientId: 'alerting-service-producer',
  brokers: config.kafka.brokers
});

const producer = kafka.producer();

export const startKafkaProducer = async () => {
  try {
    await producer.connect();
    logger.info('Alerting Kafka Producer connected');
  } catch (err: any) {
    logger.error(`Error connecting Alerting Kafka Producer: ${err.message}`);
  }
};

export const publishEvent = async (topic: string, eventType: string, data: any) => {
  try {
    const payload = {
      event_type: eventType,
      timestamp: new Date().toISOString(),
      data
    };
    await producer.send({
      topic,
      messages: [{ value: JSON.stringify(payload) }]
    });
  } catch (err: any) {
    logger.error(`Failed to publish event ${eventType}: ${err.message}`);
  }
};
