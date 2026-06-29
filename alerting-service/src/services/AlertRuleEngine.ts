import { redis } from '../utils/redis';
import { prisma } from '../repositories/db';
import { dispatchNotifications } from '../notifications';
import { config } from '../config/constants';
import { logger } from '../utils/logger';

export class AlertRuleEngine {
  /**
   * Evaluates an incoming anomaly event.
   */
  static async evaluate(event: any) {
    const { sensor_id, building, sensor_type, value, expected, anomaly_type, severity, timestamp } = event;

    // 1. Check Cooldown
    const redisKey = `alert:${sensor_type}:${sensor_id}`;
    const inCooldown = await redis.get(redisKey);
    
    if (inCooldown) {
      logger.debug(`Alert for ${sensor_id} is in cooldown. Suppressing duplicate.`);
      return; // Skip
    }

    // 2. Set Cooldown (ttl in seconds)
    const ttlSeconds = config.alertEngine.cooldownMinutes * 60;
    await redis.set(redisKey, 'active', 'EX', ttlSeconds);

    // 3. Create Alert Record for MEDIUM and above
    let alertRecord = null;
    if (['MEDIUM', 'HIGH', 'CRITICAL'].includes(severity)) {
      try {
        alertRecord = await prisma.alert.create({
          data: {
            sensorId: sensor_id,
            building,
            sensorType: sensor_type,
            currentValue: value,
            expectedValue: expected,
            severity,
            status: 'OPEN',
            createdAt: new Date(timestamp || Date.now())
          }
        });
        logger.info(`Stored new ${severity} alert for sensor ${sensor_id}`);
      } catch (dbErr: any) {
        logger.error(`Failed to store alert in DB: ${dbErr.message}`);
      }
    }

    // 4. Dispatch Notifications
    const notificationPayload = {
      sensorId: sensor_id,
      building,
      sensorType: sensor_type,
      currentValue: value,
      expectedValue: expected,
      severity,
      timestamp,
      alertId: alertRecord?.id
    };

    await dispatchNotifications(notificationPayload);
  }
}
