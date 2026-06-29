from celery import shared_task
from datetime import datetime, timezone
from app.anomaly.strategies import AnomalyDetector
from app.repository.analytics_repo import analytics_repo
from app.kafka.producer import KafkaProducerManager
from app.schemas.telemetry import TelemetryEvent
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

local_kafka_producer = None

def get_kafka_producer():
    global local_kafka_producer
    if local_kafka_producer is None:
        local_kafka_producer = KafkaProducerManager()
        local_kafka_producer.start()
    return local_kafka_producer

@shared_task(name="analyze_telemetry")
def analyze_telemetry(payload: dict):
    try:
        event = TelemetryEvent(**payload)
        
        # 1. Fetch recent history for this sensor (last 5 mins is enough for moving avg/Z-score)
        # In a real heavy traffic system, caching this in Redis would be optimal
        start_time = "-5m"
        raw_history = analytics_repo.query_raw_telemetry(start_time, sensor_id=event.sensor_id)
        
        # Extract just the values for this sensor
        historical_values = []
        for row in raw_history:
            historical_values.append(row.get("_value", 0))
                
        # 2. Run detection strategies
        anomaly_detected = False
        anomaly_type = ""
        severity = "MEDIUM"
        expected = None
        
        if AnomalyDetector.threshold_check(event.type, event.value):
            anomaly_detected = True
            anomaly_type = "Threshold"
            severity = "HIGH"
        elif AnomalyDetector.z_score_check(event.value, historical_values):
            anomaly_detected = True
            anomaly_type = "Z-Score"
        elif AnomalyDetector.moving_average_check(event.value, historical_values):
            anomaly_detected = True
            anomaly_type = "Spike"
            
        # 3. If anomaly, publish to Kafka
        if anomaly_detected:
            anomaly_msg = {
                "sensor_id": event.sensor_id,
                "building": event.building,
                "sensor_type": event.type,
                "value": event.value,
                "expected": expected,
                "anomaly_type": anomaly_type,
                "severity": severity,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
            anomaly_event = {
                "event_type": "alert.triggered",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "data": anomaly_msg
            }
            logger.warning(f"Anomaly detected! {anomaly_msg}")
            get_kafka_producer().publish_anomaly(anomaly_event)
            
    except Exception as e:
        logger.error(f"Error in analyze_telemetry task: {e}", exc_info=True)
