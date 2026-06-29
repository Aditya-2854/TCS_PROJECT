#!/bin/bash

# Simple script to backup the databases

BACKUP_DIR="../backups/$(date +%Y%m%d_%H%M%S)"
mkdir -p $BACKUP_DIR

echo "Starting backups..."

# Postgres Backup
echo "Backing up PostgreSQL..."
docker exec campus-postgres pg_dump -U campus_admin smart_campus_alerts > $BACKUP_DIR/postgres_backup.sql

# InfluxDB Backup
echo "Backing up InfluxDB..."
docker exec campus-influxdb influx backup /tmp/influx_backup -t my-super-secret-auth-token
docker cp campus-influxdb:/tmp/influx_backup $BACKUP_DIR/influx_backup

echo "Backups completed successfully in $BACKUP_DIR"
