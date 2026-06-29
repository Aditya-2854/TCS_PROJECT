from celery import Celery
from app.config.settings import settings

celery_app = Celery(
    "analytics_tasks",
    broker=settings.redis_url,
    backend=settings.redis_url,
    include=["app.tasks.aggregation_tasks", "app.tasks.anomaly_tasks"]
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=3600,
)

from celery.signals import worker_process_init
from celery.schedules import crontab

@worker_process_init.connect
def init_worker(**kwargs):
    from app.tasks.anomaly_tasks import kafka_producer
    # Force lazy initialization in each child process
    kafka_producer.producer = None

celery_app.conf.beat_schedule = {
    'run-hourly-aggregation': {
        'task': 'hourly_aggregation',
        'schedule': crontab(minute=0), # Run at the start of every hour
    },
    'run-daily-aggregation': {
        'task': 'daily_aggregation',
        'schedule': crontab(minute=0, hour=0), # Run at midnight
    },
}
