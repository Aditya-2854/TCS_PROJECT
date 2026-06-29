import json
import threading
from confluent_kafka import Consumer, KafkaError
from app.config.settings import settings
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

class KafkaConsumerManager:
    def __init__(self):
        self.conf = {
            'bootstrap.servers': settings.kafka_bootstrap_servers,
            'group.id': 'analytics-service-group',
            'auto.offset.reset': 'earliest',
            'enable.auto.commit': False
        }
        self.topic = settings.kafka_ingested_topic
        self.running = False
        self.consumer = None

    def start_consuming(self, message_handler):
        self.running = True
        thread = threading.Thread(target=self._consume_loop, args=(message_handler,))
        thread.daemon = True
        thread.start()
        logger.info("Kafka Consumer thread started.")

    def _consume_loop(self, message_handler):
        try:
            self.consumer = Consumer(self.conf)
            self.consumer.subscribe([self.topic])
            logger.info(f"Subscribed to topic: {self.topic}")
            
            while self.running:
                msg = self.consumer.poll(timeout=1.0)
                
                if msg is None:
                    continue
                if msg.error():
                    if msg.error().code() == KafkaError._PARTITION_EOF:
                        continue
                    else:
                        logger.error(f"Kafka error: {msg.error()}")
                        break

                try:
                    payload = json.loads(msg.value().decode('utf-8'))
                    
                    # Unwrap event format if present
                    event_data = payload.get('data') if payload.get('event_type') == 'sensor.reading' else payload
                    
                    if not event_data:
                        continue
                        
                    message_handler(event_data)
                    # Trigger the anomaly detection celery task
                    from app.tasks.celery_app import celery_app
                    celery_app.send_task("analyze_telemetry", args=[event_data])
                    
                    # Commit offsets only after successful processing
                    self.consumer.commit(asynchronous=False)
                except Exception as e:
                    logger.error(f"Failed to process message: {e}", exc_info=True)
                    
        except Exception as e:
            logger.error(f"Consumer loop error: {e}")
        finally:
            if self.consumer:
                self.consumer.close()
                logger.info("Kafka Consumer closed.")

    def stop(self):
        self.running = False

kafka_consumer = KafkaConsumerManager()
