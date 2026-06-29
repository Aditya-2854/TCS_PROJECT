from influxdb_client import Point
from app.database.influx import influx_manager
from app.schemas.sensor import SensorReading
from app.config.settings import settings
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

class TelemetryRepository:
    def __init__(self):
        self.write_api = influx_manager.get_write_api()
        self.query_api = influx_manager.get_query_api()
        self.bucket = settings.influxdb_bucket
        self.org = settings.influxdb_org

    def save_reading(self, reading: SensorReading) -> bool:
        try:
            point = (
                Point("sensor_readings")
                .tag("sensor_id", reading.sensor_id)
                .tag("building", reading.building)
                .tag("sensor_type", reading.type)
                .field("value", reading.value)
                .time(reading.timestamp)
            )
            
            if reading.unit:
                point.field("unit", reading.unit)
                
            self.write_api.write(bucket=self.bucket, org=self.org, record=point)
            logger.info(f"Saved reading to InfluxDB: {reading.sensor_id} -> {reading.value}")
            return True
        except Exception as e:
            logger.error(f"Failed to save reading to InfluxDB: {e}", exc_info=True)
            return False

    def get_latest(self):
        query = f'''
        from(bucket: "{self.bucket}")
          |> range(start: -1h)
          |> filter(fn: (r) => r["_measurement"] == "sensor_readings")
          |> last()
        '''
        try:
            tables = self.query_api.query(query, org=self.org)
            results = []
            for table in tables:
                for record in table.records:
                    results.append(record.values)
            return results
        except Exception as e:
            logger.error(f"Failed to query latest metrics: {e}")
            return []

telemetry_repo = TelemetryRepository()
