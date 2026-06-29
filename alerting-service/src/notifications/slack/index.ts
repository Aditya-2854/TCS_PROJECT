import axios from 'axios';
import { config } from '../../config/constants';
import { logger } from '../../utils/logger';

export const sendSlackNotification = async (alert: any) => {
  if (!config.slack.webhookUrl) {
    logger.warn('Slack Webhook URL is not configured. Skipping Slack notification.');
    return;
  }

  const message = {
    text: `🚨 *Smart Campus Alert*`,
    attachments: [
      {
        color: alert.severity === 'CRITICAL' ? '#FF0000' : '#FFA500',
        fields: [
          { title: 'Building', value: alert.building, short: true },
          { title: 'Sensor', value: alert.sensorId, short: true },
          { title: 'Type', value: alert.sensorType, short: true },
          { title: 'Severity', value: alert.severity, short: true },
          { title: 'Current Value', value: alert.currentValue.toString(), short: true },
          { title: 'Expected Value', value: alert.expectedValue?.toString() || 'N/A', short: true },
          { title: 'Time', value: alert.timestamp || new Date().toISOString(), short: false },
        ]
      }
    ]
  };

  try {
    await axios.post(config.slack.webhookUrl, message);
    logger.info(`Slack notification sent for alert on sensor ${alert.sensorId}`);
  } catch (error: any) {
    logger.error(`Failed to send Slack notification: ${error.message}`);
  }
};
