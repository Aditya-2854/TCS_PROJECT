from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    mqtt_host: str = "localhost"
    mqtt_port: int = 1883
    
    influxdb_url: str = "http://localhost:8086"
    influxdb_token: str
    influxdb_org: str
    influxdb_bucket: str
    
    kafka_bootstrap_servers: str = "localhost:9092"
    kafka_topic: str = "telemetry.ingested"
    
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

settings = Settings()
