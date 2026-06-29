import json
from confluent_kafka import Producer
from app.config.settings import settings
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

class KafkaProducerManager:
    def __init__(self):
        self.producer = None
        self.topic = settings.kafka_anomaly_topic
        
    def start(self):
        if self.producer:
            return
            
        conf = {
            'bootstrap.servers': settings.kafka_bootstrap_servers,
            'client.id': 'analytics-service-producer',
            'retries': 5,
            'compression.type': 'gzip',
            'acks': 'all'
        }
        try:
            self.producer = Producer(conf)
            logger.info(f"Kafka Producer initialized for {settings.kafka_bootstrap_servers}")
        except Exception as e:
            logger.error(f"Failed to initialize Kafka Producer: {e}")
            self.producer = None

    def delivery_report(self, err, msg):
        if err is not None:
            logger.error(f"Message delivery failed: {err}")
        else:
            logger.info(f"Message delivered to {msg.topic()} [{msg.partition()}]")

    def publish_anomaly(self, anomaly_event: dict):
        if not self.producer:
            # Lazy initialization for Celery worker processes
            self.start()
            if not self.producer:
                logger.error("Kafka Producer not initialized.")
                return False
            
        try:
            self.producer.poll(0)
            payload = json.dumps(anomaly_event)
            self.producer.produce(
                self.topic,
                payload.encode('utf-8'),
                callback=self.delivery_report
            )
            self.producer.flush()
            return True
        except Exception as e:
            logger.error(f"Failed to publish anomaly to Kafka: {e}")
            return False

    def flush(self):
        if self.producer:
            self.producer.flush()

kafka_producer = KafkaProducerManager()
