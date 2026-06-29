import pytest
from app.aggregation.calculator import Aggregator
from app.anomaly.strategies import AnomalyDetector
from app.config.settings import settings

def test_aggregator():
    values = [10.0, 20.0, 30.0, 40.0, 50.0]
    stats = Aggregator.calculate_statistics(values)
    
    assert stats["average"] == 30.0
    assert stats["minimum"] == 10.0
    assert stats["maximum"] == 50.0
    assert stats["median"] == 30.0
    assert stats["total"] == 150.0
    assert stats["count"] == 5
    assert stats["std_dev"] > 0

def test_aggregator_empty():
    stats = Aggregator.calculate_statistics([])
    assert stats["count"] == 0
    assert stats["average"] == 0.0

def test_anomaly_threshold():
    # settings.temp_threshold is 45.0
    assert AnomalyDetector.threshold_check("temperature", 50.0) == True
    assert AnomalyDetector.threshold_check("temperature", 40.0) == False

def test_anomaly_z_score():
    # historical values mean=10, std=~0, so anything outside is spike
    history = [10.0, 10.1, 9.9, 10.0, 10.0]
    assert AnomalyDetector.z_score_check(100.0, history) == True
    assert AnomalyDetector.z_score_check(10.2, history) == False

def test_anomaly_moving_avg():
    history = [10.0, 10.0, 10.0, 10.0, 10.0]
    # spike > 1.5 * 10 (15)
    assert AnomalyDetector.moving_average_check(16.0, history) == True
    assert AnomalyDetector.moving_average_check(12.0, history) == False
