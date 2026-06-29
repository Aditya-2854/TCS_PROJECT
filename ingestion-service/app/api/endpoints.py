from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime
from app.database.influx import influx_manager
from app.mqtt.subscriber import mqtt_subscriber
from app.kafka.producer import kafka_manager
from app.repository.telemetry_repo import telemetry_repo

router = APIRouter()

class HealthResponse(BaseModel):
    status: str
    mqtt_connected: bool
    influxdb_connected: bool
    kafka_producer_ready: bool

@router.get("/health", response_model=HealthResponse)
def health_check():
    return HealthResponse(
        status="ok",
        mqtt_connected=mqtt_subscriber.is_connected,
        influxdb_connected=influx_manager.ping(),
        kafka_producer_ready=kafka_manager.producer is not None
    )

@router.get("/metrics/latest")
def get_latest_metrics():
    """Return latest reading for every sensor."""
    results = telemetry_repo.get_latest()
    return {"status": "success", "data": results}

@router.get("/metrics/{sensor_id}")
def get_sensor_metrics(
    sensor_id: str, 
    limit: int = Query(10, ge=1, le=100),
    start_time: Optional[str] = "-1h",
    end_time: Optional[str] = "now()"
):
    """Return recent readings for a specific sensor."""
    query = f'''
    from(bucket: "{telemetry_repo.bucket}")
      |> range(start: {start_time}, stop: {end_time})
      |> filter(fn: (r) => r["_measurement"] == "sensor_readings")
      |> filter(fn: (r) => r["sensor_id"] == "{sensor_id}")
      |> limit(n: {limit})
    '''
    try:
        tables = telemetry_repo.query_api.query(query, org=telemetry_repo.org)
        results = []
        for table in tables:
            for record in table.records:
                results.append(record.values)
        return {"status": "success", "data": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
