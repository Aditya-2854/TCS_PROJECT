from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class SensorReading(BaseModel):
    sensor_id: str = Field(..., description="Unique ID of the sensor")
    type: str = Field(..., description="Type of the sensor (e.g., electricity, water)")
    value: float = Field(..., description="The reading value")
    timestamp: datetime = Field(..., description="ISO8601 timestamp of the reading")
    building: str = Field(..., description="Building where the sensor is located")
    unit: Optional[str] = Field(None, description="Unit of measurement")

    model_config = {
        "json_schema_extra": {
            "example": {
                "sensor_id": "sensor001",
                "type": "electricity",
                "value": 18.7,
                "timestamp": "2026-06-28T10:15:25Z",
                "building": "Library",
                "unit": "kWh"
            }
        }
    }
