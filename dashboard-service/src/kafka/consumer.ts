import { Kafka } from 'kafkajs';
import { config } from '../config/constants';
import { broadcastTelemetry, broadcastAnomaly } from '../websocket/socket';
import { heartbeatDevice } from '../services/apiClient';
import { logger } from '../utils/logger';

const kafka = new Kafka({
  clientId: 'dashboard-service',
  brokers: config.kafka.brokers
});

const consumer = kafka.consumer({ groupId: 'dashboard-service-group' });

export const startKafkaConsumer = async () => {
  try {
    await consumer.connect();
    logger.info('Dashboard Kafka Consumer connected');
    
    await consumer.subscribe({ topic: config.kafka.ingestedTopic, fromBeginning: false });
    await consumer.subscribe({ topic: config.kafka.anomalyTopic, fromBeginning: false });
    
    await consumer.run({
      autoCommit: true, // Auto-commit is fine here since it's just for live dashboard updates
      eachMessage: async ({ topic, partition, message }) => {
        if (!message.value) return;
        
        try {
          let payload = JSON.parse(message.value.toString());
          const eventType = payload.event_type;
          
          if (eventType && payload.data) {
            payload = payload.data;
          }
          
          if (topic === config.kafka.ingestedTopic) {
            broadcastTelemetry(payload);
            if (payload.sensor_id) {
                heartbeatDevice(payload.sensor_id);
            }
          } else if (topic === config.kafka.anomalyTopic) {
            if (eventType === 'alert.resolved') {
              // Send a special resolution event so frontend can update live list
              broadcastAnomaly({ ...payload, isResolvedEvent: true });
            } else {
              broadcastAnomaly(payload);
            }
          }
          
        } catch (err: any) {
          logger.error(`Failed to process Kafka message for Dashboard: ${err.message}`);
        }
      }
    });
  } catch (error: any) {
    logger.error(`Error connecting Dashboard Kafka Consumer: ${error.message}`);
    setTimeout(startKafkaConsumer, 5000);
  }
};

export const stopKafkaConsumer = async () => {
  await consumer.disconnect();
};
