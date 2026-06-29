import numpy as np
from datetime import datetime, timezone

class Aggregator:
    @staticmethod
    def calculate_statistics(values: list[float]) -> dict:
        if not values:
            return {
                "average": 0.0, "minimum": 0.0, "maximum": 0.0,
                "median": 0.0, "total": 0.0, "std_dev": 0.0, "count": 0
            }
            
        arr = np.array(values)
        return {
            "average": float(np.mean(arr)),
            "minimum": float(np.min(arr)),
            "maximum": float(np.max(arr)),
            "median": float(np.median(arr)),
            "total": float(np.sum(arr)),
            "std_dev": float(np.std(arr)),
            "count": len(arr)
        }
