import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.api.endpoints import router as api_router
from app.kafka.consumer import kafka_consumer
from app.scheduler.jobs import scheduler_manager
from app.database.influx import influx_manager
from app.kafka.producer import kafka_producer
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

# Dummy handler to just pass through, celery task triggered in consumer loop
def handle_telemetry(payload):
    pass

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Analytics Service...")
    # Start Kafka Producer
    kafka_producer.start()
    # Start Kafka Consumer Thread
    kafka_consumer.start_consuming(handle_telemetry)
    # Start APScheduler
    scheduler_manager.start()
    
    yield
    
    logger.info("Shutting down Analytics Service...")
    kafka_consumer.stop()
    scheduler_manager.stop()
    kafka_producer.flush()
    influx_manager.close()

from prometheus_fastapi_instrumentator import Instrumentator

app = FastAPI(
    title="Smart Campus Analytics Service",
    description="Analytics and Anomaly Detection for IoT telemetry",
    version="1.0.0",
    lifespan=lifespan
)

Instrumentator().instrument(app).expose(app)

app.include_router(api_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8082)
