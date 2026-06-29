import nodemailer from 'nodemailer';
import { config } from '../../config/constants';
import { logger } from '../../utils/logger';

const transporter = nodemailer.createTransport({
  host: config.email.host,
  port: config.email.port,
  auth: {
    user: config.email.user,
    pass: config.email.pass
  }
});

export const sendEmailNotification = async (alert: any, isEscalation = false) => {
  if (!config.email.host) {
    logger.warn('SMTP configuration is missing. Skipping email notification.');
    return;
  }

  const subject = `${isEscalation ? '[ESCALATION] ' : ''}🚨 Critical Alert: ${alert.sensorType} in ${alert.building}`;
  
  const htmlContent = `
    <h2>Smart Campus Alert</h2>
    ${isEscalation ? '<h3>⚠️ ESCALATION NOTICE: This issue remains unresolved.</h3>' : ''}
    <p><strong>Campus:</strong> Smart Campus</p>
    <p><strong>Building:</strong> ${alert.building}</p>
    <p><strong>Sensor:</strong> ${alert.sensorId}</p>
    <p><strong>Severity:</strong> ${alert.severity}</p>
    <p><strong>Current Value:</strong> ${alert.currentValue}</p>
    <p><strong>Expected Value:</strong> ${alert.expectedValue || 'N/A'}</p>
    <p><strong>Time:</strong> ${alert.timestamp || new Date().toISOString()}</p>
    <hr />
    <p>Please log in to the Smart Campus Dashboard to acknowledge or resolve this alert.</p>
  `;

  try {
    await transporter.sendMail({
      from: config.email.from,
      to: config.email.adminEmails.join(', '),
      subject,
      html: htmlContent
    });
    logger.info(`Email notification sent to admins for alert on sensor ${alert.sensorId}`);
  } catch (error: any) {
    logger.error(`Failed to send Email notification: ${error.message}`);
  }
};
