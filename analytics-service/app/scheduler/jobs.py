from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from app.tasks.aggregation_tasks import perform_hourly_aggregation, perform_daily_aggregation
from app.utils.logger import setup_logger

logger = setup_logger(__name__)

class SchedulerManager:
    def __init__(self):
        self.scheduler = BackgroundScheduler()

    def start(self):
        # Hourly aggregation at the top of every hour
        self.scheduler.add_job(
            perform_hourly_aggregation.delay,
            CronTrigger(minute=0),
            id="hourly_aggregation",
            replace_existing=True
        )
        
        # Daily aggregation at midnight
        self.scheduler.add_job(
            perform_daily_aggregation.delay,
            CronTrigger(hour=0, minute=0),
            id="daily_aggregation",
            replace_existing=True
        )
        
        self.scheduler.start()
        logger.info("APScheduler started with hourly and daily aggregation jobs.")

    def stop(self):
        self.scheduler.shutdown()
        logger.info("APScheduler stopped.")

scheduler_manager = SchedulerManager()
