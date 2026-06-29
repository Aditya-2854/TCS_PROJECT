import time
import paho.mqtt.client as mqtt
from app.config.settings import settings
from app.services.ingestion_service import ingestion_service
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

class MQTTSubscriber:
    def __init__(self):
        self.client = mqtt.Client(client_id="ingestion-service-subscriber")
        self.client.on_connect = self.on_connect
        self.client.on_disconnect = self.on_disconnect
        self.client.on_message = self.on_message
        self.is_connected = False

    def on_connect(self, client, userdata, flags, rc):
        if rc == 0:
            logger.info(f"Connected successfully to MQTT Broker at {settings.mqtt_host}:{settings.mqtt_port}")
            self.is_connected = True
            # Subscribe to all sensor data
            topic = "campus/+/+"
            self.client.subscribe(topic)
            logger.info(f"Subscribed to wildcard topic: {topic}")
        else:
            logger.error(f"Failed to connect to MQTT Broker, return code {rc}")

    def on_disconnect(self, client, userdata, rc):
        self.is_connected = False
        logger.warning(f"Disconnected from MQTT Broker with return code {rc}")
        if rc != 0:
            logger.info("Attempting to reconnect...")

    def on_message(self, client, userdata, msg):
        payload = msg.payload.decode("utf-8")
        logger.debug(f"Received message on topic {msg.topic}: {payload}")
        # Pass to business logic
        ingestion_service.process_message(msg.topic, payload)

    def start(self):
        # Implement auto-reconnect with exponential backoff if initial connection fails
        retry_interval = 2
        max_interval = 60
        
        while not self.is_connected:
            try:
                logger.info(f"Connecting to MQTT Broker at {settings.mqtt_host}:{settings.mqtt_port}...")
                self.client.connect(settings.mqtt_host, settings.mqtt_port, 60)
                break
            except Exception as e:
                logger.error(f"MQTT Broker not reachable: {e}. Retrying in {retry_interval} seconds...")
                time.sleep(retry_interval)
                retry_interval = min(retry_interval * 2, max_interval)

        self.client.loop_start()

    def stop(self):
        self.client.loop_stop()
        self.client.disconnect()

mqtt_subscriber = MQTTSubscriber()
