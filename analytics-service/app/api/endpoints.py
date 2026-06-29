from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from app.database.influx import influx_manager
from app.repository.analytics_repo import analytics_repo
from app.tasks.celery_app import celery_app
from app.kafka.consumer import kafka_consumer

router = APIRouter()

@router.get("/health")
def health_check():
    # Simple check for dependencies
    celery_status = False
    try:
        inspect = celery_app.control.inspect()
        celery_status = inspect.ping() is not None
    except Exception:
        pass
        
    return {
        "status": "ok",
        "influxdb_connected": influx_manager.ping(),
        "kafka_consumer_running": kafka_consumer.running,
        "celery_broker_connected": celery_status
    }

@router.get("/analytics/hourly")
def get_hourly_analytics(
    sensor_id: Optional[str] = None,
    limit: int = Query(24, ge=1, le=168)
):
    filter_query = f'|> filter(fn: (r) => r["sensor_id"] == "{sensor_id}")' if sensor_id else ''
    # Using 1-minute aggregation for demo purposes so data shows up quickly
    query = f'''
    from(bucket: "{analytics_repo.bucket}")
      |> range(start: -1h)
      |> filter(fn: (r) => r["_measurement"] == "sensor_readings")
      |> filter(fn: (r) => r["_field"] == "value")
      {filter_query}
      |> aggregateWindow(every: 1m, fn: mean, createEmpty: false)
      |> yield(name: "mean")
    '''
    try:
        tables = analytics_repo.query_api.query(query, org=analytics_repo.org)
        results = []
        for table in tables:
            for record in table.records:
                results.append(record.values)
        return {"status": "success", "data": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/analytics/daily")
def get_daily_analytics(
    sensor_id: Optional[str] = None,
    limit: int = Query(7, ge=1, le=30)
):
    filter_query = f'|> filter(fn: (r) => r["sensor_id"] == "{sensor_id}")' if sensor_id else ''
    # Using 1-hour aggregation for demo purposes so it shows up quickly
    query = f'''
    from(bucket: "{analytics_repo.bucket}")
      |> range(start: -24h)
      |> filter(fn: (r) => r["_measurement"] == "sensor_readings")
      |> filter(fn: (r) => r["_field"] == "value")
      {filter_query}
      |> aggregateWindow(every: 1h, fn: mean, createEmpty: false)
      |> yield(name: "mean")
    '''
    try:
        tables = analytics_repo.query_api.query(query, org=analytics_repo.org)
        results = []
        for table in tables:
            for record in table.records:
                results.append(record.values)
        return {"status": "success", "data": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
