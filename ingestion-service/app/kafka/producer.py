import json
from confluent_kafka import Producer
from app.config.settings import settings
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

class KafkaManager:
    def __init__(self):
        conf = {
            'bootstrap.servers': settings.kafka_bootstrap_servers,
            'client.id': 'ingestion-service-producer',
            'retries': 5, # Implement producer retries
            'compression.type': 'gzip', # Enable compression
            'acks': 'all' # Strong acknowledgements
        }
        try:
            self.producer = Producer(conf)
            self.topic = settings.kafka_topic
            logger.info(f"Kafka Producer initialized for bootstrap servers: {settings.kafka_bootstrap_servers}")
        except Exception as e:
            logger.error(f"Failed to initialize Kafka Producer: {e}")
            self.producer = None

    def delivery_report(self, err, msg):
        if err is not None:
            logger.error(f"Message delivery failed: {err}")
        else:
            logger.info(f"Message delivered to {msg.topic()} [{msg.partition()}]")

    def publish_event(self, data: dict):
        if not self.producer:
            logger.error("Kafka Producer is not initialized.")
            return False
            
        try:
            # Trigger any available delivery report callbacks from previous produce() calls
            self.producer.poll(0)
            
            # Asynchronously produce a message. The delivery report callback will
            # be triggered from poll() above, or flush() below, when the message has
            # been successfully delivered or failed permanently.
            payload = json.dumps(data)
            self.producer.produce(
                self.topic, 
                payload.encode('utf-8'), 
                callback=self.delivery_report
            )
            return True
        except Exception as e:
            logger.error(f"Failed to publish to Kafka: {e}")
            return False

    def flush(self):
        if self.producer:
            self.producer.flush()

kafka_manager = KafkaManager()
