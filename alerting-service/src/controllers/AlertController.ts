import { Request, Response } from 'express';
import { prisma } from '../repositories/db';
import { logger } from '../utils/logger';

export class AlertController {
  
  static async getAlerts(req: Request, res: Response) {
    try {
      const { status, severity, building, sensorId, limit = '50', page = '1' } = req.query;
      
      const take = parseInt(limit as string, 10);
      const skip = (parseInt(page as string, 10) - 1) * take;

      const where: any = {};
      if (status) where.status = status;
      if (severity) where.severity = severity;
      if (building) where.building = building;
      if (sensorId) where.sensorId = sensorId;

      const alerts = await prisma.alert.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: 'desc' }
      });
      
      const total = await prisma.alert.count({ where });

      res.json({
        data: alerts,
        meta: { total, page: parseInt(page as string, 10), limit: take }
      });
    } catch (err: any) {
      logger.error(`Error fetching alerts: ${err.message}`);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async getAlertById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const alert = await prisma.alert.findUnique({ where: { id } });
      if (!alert) {
        return res.status(404).json({ error: 'Alert not found' });
      }
      res.json(alert);
    } catch (err: any) {
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async acknowledgeAlert(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name = 'System Admin' } = req.body || {};
      
      const alert = await prisma.alert.update({
        where: { id },
        data: {
          status: 'ACKNOWLEDGED',
          acknowledgedBy: name,
          acknowledgedAt: new Date()
        }
      });
      
      logger.info(`Alert ${id} acknowledged by ${name}`);
      res.json(alert);
    } catch (err: any) {
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async resolveAlert(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      const alert = await prisma.alert.update({
        where: { id },
        data: {
          status: 'RESOLVED',
          resolvedAt: new Date()
        }
      });
      
      logger.info(`Alert ${id} resolved`);
      
      // Publish event to Kafka
      const { publishEvent } = require('../kafka/producer');
      const { config } = require('../config/constants');
      await publishEvent(config.kafka.anomalyTopic, 'alert.resolved', alert);
      
      res.json(alert);
    } catch (err: any) {
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async getStatistics(req: Request, res: Response) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [totalToday, critical, resolved, open] = await Promise.all([
        prisma.alert.count({ where: { createdAt: { gte: today } } }),
        prisma.alert.count({ where: { severity: 'CRITICAL', status: 'OPEN' } }),
        prisma.alert.count({ where: { status: 'RESOLVED' } }),
        prisma.alert.count({ where: { status: 'OPEN' } }),
      ]);

      res.json({
        todayAlerts: totalToday,
        criticalOpenAlerts: critical,
        totalResolved: resolved,
        totalOpen: open
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}
