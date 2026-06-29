import numpy as np
from app.config.settings import settings
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

class AnomalyDetector:
    @staticmethod
    def threshold_check(sensor_type: str, value: float) -> bool:
        thresholds = {
            "temperature": settings.temp_threshold,
            "electricity": settings.electricity_threshold,
            "air_quality": settings.aqi_threshold,
            "water": settings.water_threshold
        }
        
        limit = thresholds.get(sensor_type)
        if limit and value > limit:
            return True
        return False

    @staticmethod
    def z_score_check(value: float, historical_values: list[float]) -> bool:
        if len(historical_values) < 5:
            return False # Not enough data
            
        mean = np.mean(historical_values)
        std_dev = np.std(historical_values)
        
        if std_dev == 0:
            return False
            
        z_score = abs(value - mean) / std_dev
        return z_score > settings.z_score_limit

    @staticmethod
    def moving_average_check(value: float, historical_values: list[float]) -> bool:
        window = settings.moving_average_window
        if len(historical_values) < window:
            return False
            
        recent_values = historical_values[-window:]
        moving_avg = np.mean(recent_values)
        
        # Flag if value spikes by more than 50% of the moving average
        if moving_avg > 0 and value > (moving_avg * 1.5):
            return True
        return False
