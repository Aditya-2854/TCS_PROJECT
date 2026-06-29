import pytest
from pydantic import ValidationError
from app.schemas.sensor import SensorReading
from datetime import datetime, timezone

def test_valid_sensor_reading():
    data = {
        "sensor_id": "sensor001",
        "type": "electricity",
        "value": 18.7,
        "timestamp": "2026-06-28T10:15:25Z",
        "building": "Library",
        "unit": "kWh"
    }
    reading = SensorReading(**data)
    assert reading.sensor_id == "sensor001"
    assert reading.value == 18.7
    assert reading.unit == "kWh"
    assert reading.timestamp.year == 2026

def test_missing_required_fields():
    data = {
        "sensor_id": "sensor001",
        # missing type, value, timestamp, building
    }
    with pytest.raises(ValidationError) as exc_info:
        SensorReading(**data)
        
    errors = exc_info.value.errors()
    assert len(errors) == 4 # type, value, timestamp, building

def test_invalid_type_conversion():
    data = {
        "sensor_id": "sensor001",
        "type": "electricity",
        "value": "not-a-float", # Should fail
        "timestamp": "2026-06-28T10:15:25Z",
        "building": "Library"
    }
    with pytest.raises(ValidationError):
        SensorReading(**data)
