from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class TelemetryEvent(BaseModel):
    sensor_id: str
    building: str
    type: str
    value: float
    timestamp: datetime

class AnomalyEvent(BaseModel):
    sensor_id: str
    building: str
    sensor_type: str
    value: float
    expected: Optional[float] = None
    anomaly_type: str
    severity: str
    timestamp: datetime
