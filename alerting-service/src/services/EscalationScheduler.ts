import { prisma } from '../repositories/db';
import { dispatchNotifications } from '../notifications';
import { config } from '../config/constants';
import { logger } from '../utils/logger';

export class EscalationScheduler {
  private timer: NodeJS.Timeout | null = null;

  start() {
    if (this.timer) return;
    
    // Periodically check for unresolved critical alerts
    this.timer = setInterval(async () => {
      try {
        await this.escalateCriticalAlerts();
      } catch (e: any) {
        logger.error(`Error in Escalation Scheduler: ${e.message}`);
      }
    }, config.alertEngine.escalationIntervalMs);
    
    logger.info(`Escalation Scheduler started (Interval: ${config.alertEngine.escalationIntervalMs}ms)`);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
      logger.info('Escalation Scheduler stopped.');
    }
  }

  private async escalateCriticalAlerts() {
    // Find all CRITICAL alerts that are still OPEN
    const openCriticalAlerts = await prisma.alert.findMany({
      where: {
        severity: 'CRITICAL',
        status: 'OPEN'
      }
    });

    if (openCriticalAlerts.length === 0) return;

    logger.info(`Found ${openCriticalAlerts.length} OPEN CRITICAL alerts. Escalating...`);

    for (const alert of openCriticalAlerts) {
      await dispatchNotifications(alert, true);
    }
  }
}

export const escalationScheduler = new EscalationScheduler();
