import json
from pydantic import ValidationError
from app.schemas.sensor import SensorReading
from app.repository.telemetry_repo import telemetry_repo
from app.kafka.producer import kafka_manager
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

class IngestionService:
    def process_message(self, topic: str, payload: str):
        try:
            # 1. Parse JSON
            data = json.loads(payload)
            
            # 2. Validate payload
            reading = SensorReading(**data)
            
            # 3. Store in InfluxDB
            success = telemetry_repo.save_reading(reading)
            
            if success:
                # 4. Publish event to Kafka
                event_payload = {
                    "event_type": "sensor.reading",
                    "timestamp": reading.timestamp.isoformat(),
                    "data": {
                        "sensor_id": reading.sensor_id,
                        "building": reading.building,
                        "type": reading.type,
                        "value": reading.value,
                        "timestamp": reading.timestamp.isoformat()
                    }
                }
                kafka_manager.publish_event(event_payload)
                
                # 5. Heartbeat device to mark it online
                try:
                    import requests
                    requests.put(f"http://device-service:8080/devices/{reading.sensor_id}/heartbeat", timeout=2)
                except Exception as req_err:
                    logger.warning(f"Failed to heartbeat device {reading.sensor_id}: {req_err}")
                
        except json.JSONDecodeError as e:
            logger.error(f"Failed to decode JSON payload: {payload}. Error: {e}")
        except ValidationError as e:
            logger.error(f"Validation failed for payload: {payload}. Error: {e.errors()}")
        except Exception as e:
            logger.error(f"Unexpected error processing message: {e}", exc_info=True)

ingestion_service = IngestionService()
