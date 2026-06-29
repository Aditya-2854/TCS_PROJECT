from celery import shared_task
from datetime import datetime, timezone
from app.aggregation.calculator import Aggregator
from app.repository.analytics_repo import analytics_repo
from app.utils.logger import setup_logger
from collections import defaultdict

logger = setup_logger(__name__)

@shared_task(name="hourly_aggregation")
def perform_hourly_aggregation():
    logger.info("Starting hourly aggregation task")
    try:
        raw_data = analytics_repo.query_raw_telemetry("-1h", "now()")
        _process_aggregation(raw_data, "hourly_analytics")
        logger.info("Hourly aggregation completed successfully")
    except Exception as e:
        logger.error(f"Hourly aggregation failed: {e}", exc_info=True)

@shared_task(name="daily_aggregation")
def perform_daily_aggregation():
    logger.info("Starting daily aggregation task")
    try:
        raw_data = analytics_repo.query_raw_telemetry("-24h", "now()")
        _process_aggregation(raw_data, "daily_analytics")
        logger.info("Daily aggregation completed successfully")
    except Exception as e:
        logger.error(f"Daily aggregation failed: {e}", exc_info=True)

def _process_aggregation(raw_data, measurement_name):
    # Group data by (sensor_id, sensor_type, building)
    grouped_data = defaultdict(list)
    
    for row in raw_data:
        sensor_id = row.get("sensor_id")
        sensor_type = row.get("sensor_type", "unknown")
        building = row.get("building", "unknown")
        value = row.get("_value")
        
        if sensor_id and value is not None:
            key = (sensor_id, sensor_type, building)
            grouped_data[key].append(value)
            
    now = datetime.now(timezone.utc)
    
    for (sensor_id, sensor_type, building), values in grouped_data.items():
        stats = Aggregator.calculate_statistics(values)
        
        tags = {
            "sensor_id": sensor_id,
            "sensor_type": sensor_type,
            "building": building
        }
        
        analytics_repo.save_aggregation(
            measurement=measurement_name,
            tags=tags,
            fields=stats,
            timestamp=now
        )
