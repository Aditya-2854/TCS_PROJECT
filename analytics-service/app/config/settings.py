from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    influxdb_url: str = "http://localhost:8086"
    influxdb_token: str
    influxdb_org: str
    influxdb_bucket: str
    
    kafka_bootstrap_servers: str = "localhost:9092"
    kafka_ingested_topic: str = "telemetry.ingested"
    kafka_anomaly_topic: str = "telemetry.anomaly"
    
    redis_url: str = "redis://localhost:6379/0"
    
    # Anomaly Thresholds
    temp_threshold: float = 45.0
    electricity_threshold: float = 500.0
    aqi_threshold: float = 250.0
    water_threshold: float = 100.0
    
    # Advanced Anomaly
    z_score_limit: float = 3.0
    moving_average_window: int = 5
    
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

settings = Settings()
