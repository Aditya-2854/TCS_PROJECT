import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.api.endpoints import router as api_router
from app.mqtt.subscriber import mqtt_subscriber
from app.kafka.producer import kafka_manager
from app.database.influx import influx_manager
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting Ingestion Service...")
    mqtt_subscriber.start()
    
    yield
    
    # Shutdown
    logger.info("Shutting down Ingestion Service...")
    mqtt_subscriber.stop()
    kafka_manager.flush()
    influx_manager.close()

from prometheus_fastapi_instrumentator import Instrumentator

app = FastAPI(
    title="Smart Campus Ingestion Service",
    description="Telemetry ingestion pipeline for IoT sensors",
    version="1.0.0",
    lifespan=lifespan
)

Instrumentator().instrument(app).expose(app)

app.include_router(api_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8081)
