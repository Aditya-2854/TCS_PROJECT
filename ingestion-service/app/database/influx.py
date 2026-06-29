from influxdb_client import InfluxDBClient
from app.config.settings import settings
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

class InfluxDBManager:
    def __init__(self):
        self.client = InfluxDBClient(
            url=settings.influxdb_url,
            token=settings.influxdb_token,
            org=settings.influxdb_org
        )
        self.write_api = self.client.write_api()
        self.query_api = self.client.query_api()

    def get_write_api(self):
        return self.write_api
        
    def get_query_api(self):
        return self.query_api
        
    def close(self):
        self.client.close()
        logger.info("InfluxDB connection closed.")
        
    def ping(self) -> bool:
        try:
            return self.client.ping()
        except Exception as e:
            logger.error(f"Failed to ping InfluxDB: {e}")
            return False

# Singleton instance
influx_manager = InfluxDBManager()
