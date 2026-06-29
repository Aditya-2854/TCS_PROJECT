import { AlertRuleEngine } from '../src/services/AlertRuleEngine';
import { redis } from '../src/utils/redis';
import { prisma } from '../src/repositories/db';
import { dispatchNotifications } from '../src/notifications';

// Mock dependencies
jest.mock('../src/utils/redis', () => ({
  redis: {
    get: jest.fn(),
    set: jest.fn(),
  }
}));

jest.mock('../src/repositories/db', () => ({
  prisma: {
    alert: {
      create: jest.fn()
    }
  }
}));

jest.mock('../src/notifications', () => ({
  dispatchNotifications: jest.fn()
}));

describe('AlertRuleEngine', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should skip evaluation if alert is in cooldown', async () => {
    (redis.get as jest.Mock).mockResolvedValue('active');
    
    await AlertRuleEngine.evaluate({
      sensor_id: 'test_sensor',
      sensor_type: 'temperature'
    });

    expect(prisma.alert.create).not.toHaveBeenCalled();
    expect(dispatchNotifications).not.toHaveBeenCalled();
  });

  it('should process HIGH severity alerts correctly', async () => {
    (redis.get as jest.Mock).mockResolvedValue(null);
    (prisma.alert.create as jest.Mock).mockResolvedValue({ id: 'alert-123' });

    const event = {
      sensor_id: 'sensor1',
      building: 'Library',
      sensor_type: 'temperature',
      value: 50,
      severity: 'HIGH'
    };

    await AlertRuleEngine.evaluate(event);

    expect(redis.set).toHaveBeenCalled();
    expect(prisma.alert.create).toHaveBeenCalled();
    expect(dispatchNotifications).toHaveBeenCalledWith(expect.objectContaining({
      severity: 'HIGH',
      alertId: 'alert-123'
    }));
  });
});
