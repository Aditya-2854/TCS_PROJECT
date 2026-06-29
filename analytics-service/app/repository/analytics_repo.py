from influxdb_client import Point
from app.database.influx import influx_manager
from app.config.settings import settings
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

class AnalyticsRepository:
    def __init__(self):
        self.write_api = influx_manager.get_write_api()
        self.query_api = influx_manager.get_query_api()
        self.bucket = settings.influxdb_bucket
        self.org = settings.influxdb_org

    def save_aggregation(self, measurement: str, tags: dict, fields: dict, timestamp):
        try:
            point = Point(measurement)
            for k, v in tags.items():
                point.tag(k, v)
            for k, v in fields.items():
                point.field(k, float(v) if isinstance(v, (int, float)) else v)
                
            if timestamp:
                point.time(timestamp)
                
            self.write_api.write(bucket=self.bucket, org=self.org, record=point)
            logger.debug(f"Saved {measurement} to InfluxDB")
            return True
        except Exception as e:
            logger.error(f"Failed to save aggregation to InfluxDB: {e}", exc_info=True)
            return False

    def query_raw_telemetry(self, start_time: str, end_time: str = "now()", sensor_id: str = None):
        sensor_filter = f'|> filter(fn: (r) => r["sensor_id"] == "{sensor_id}")' if sensor_id else ""
        query = f'''
        from(bucket: "{self.bucket}")
          |> range(start: {start_time}, stop: {end_time})
          |> filter(fn: (r) => r["_measurement"] == "sensor_readings")
          {sensor_filter}
        '''
        try:
            tables = self.query_api.query(query, org=self.org)
            results = []
            for table in tables:
                for record in table.records:
                    results.append(record.values)
            return results
        except Exception as e:
            logger.error(f"Failed to query raw telemetry: {e}")
            return []

analytics_repo = AnalyticsRepository()
