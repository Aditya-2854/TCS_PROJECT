import { sendSlackNotification } from './slack';
import { sendEmailNotification } from './email';

export const dispatchNotifications = async (alert: any, isEscalation = false) => {
  const { severity } = alert;

  // LOW: Slack only
  if (severity === 'LOW') {
    await sendSlackNotification(alert);
    return;
  }

  // MEDIUM: Slack
  if (severity === 'MEDIUM') {
    await sendSlackNotification(alert);
    return;
  }

  // HIGH / CRITICAL: Slack + Email
  if (severity === 'HIGH' || severity === 'CRITICAL') {
    await sendSlackNotification(alert);
    await sendEmailNotification(alert, isEscalation);
    return;
  }
};
