import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { DashboardController } from '../controllers/DashboardController';
import { verifyToken } from '../auth/jwt';

const router = Router();

// Public auth routes
router.post('/auth/login', AuthController.login);

// Protected dashboard routes
router.use('/dashboard', verifyToken);

router.get('/dashboard/summary', DashboardController.getSummary);
router.get('/dashboard/health', DashboardController.getSystemHealth);
router.get('/dashboard/devices', DashboardController.getDevices);
router.post('/dashboard/devices', DashboardController.createDevice);
router.put('/dashboard/devices/:id', DashboardController.updateDevice);
router.delete('/dashboard/devices/:id', DashboardController.deleteDevice);
router.post('/dashboard/devices/:id/heartbeat', DashboardController.heartbeatDevice);
router.get('/dashboard/alerts', DashboardController.getAlerts);
router.post('/dashboard/alerts/:id/acknowledge', DashboardController.acknowledgeAlert);
router.post('/dashboard/alerts/:id/resolve', DashboardController.resolveAlert);
router.get('/dashboard/analytics', DashboardController.getAnalytics);

export default router;
