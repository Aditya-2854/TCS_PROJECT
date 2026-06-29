import axios from 'axios';
import axiosRetry from 'axios-retry';
import { config } from '../config/constants';
import { logger } from '../utils/logger';

const deviceClient = axios.create({ baseURL: config.services.device, timeout: 5000 });
const ingestionClient = axios.create({ baseURL: config.services.ingestion, timeout: 5000 });
const analyticsClient = axios.create({ baseURL: config.services.analytics, timeout: 10000 });
const alertingClient = axios.create({ baseURL: config.services.alerting, timeout: 5000 });

// Apply retry logic (Graceful Degradation / Basic Circuit Breaker fallback)
[deviceClient, ingestionClient, analyticsClient, alertingClient].forEach(client => {
  axiosRetry(client, {
    retries: 3,
    retryDelay: axiosRetry.exponentialDelay,
    retryCondition: (error) => {
      // Retry on network errors or 5xx server errors
      return axiosRetry.isNetworkOrIdempotentRequestError(error) || error.response?.status === 503;
    }
  });
});

export const getHealthStatuses = async () => {
  const statuses: any = {};
  
  const check = async (name: string, client: any) => {
    try {
      const res = await client.get('/health');
      statuses[name] = { status: 'UP', details: res.data };
    } catch (err: any) {
      statuses[name] = { status: 'DOWN', error: err.message };
    }
  };

  await Promise.all([
    check('Device Service', deviceClient),
    check('Ingestion Service', ingestionClient),
    check('Analytics Service', analyticsClient),
    check('Alerting Service', alertingClient),
  ]);
  
  return statuses;
};

export const fetchDevices = async () => {
  try {
    const res = await deviceClient.get('/devices');
    // device-service wraps the array in a data field: { status: 'success', data: [...] }
    return res.data.data || [];
  } catch (err: any) {
    logger.error(`Error fetching devices: ${err.message}`);
    return [];
  }
};

export const createDevice = async (data: any) => {
  try {
    const res = await deviceClient.post('/devices', data);
    return res.data;
  } catch (err: any) {
    logger.error(`Error creating device: ${err.message}`);
    throw err;
  }
};

export const updateDevice = async (id: string, data: any) => {
  try {
    const res = await deviceClient.put(`/devices/${id}`, data);
    return res.data;
  } catch (err: any) {
    logger.error(`Error updating device: ${err.message}`);
    throw err;
  }
};

export const deleteDevice = async (id: string) => {
  try {
    const res = await deviceClient.delete(`/devices/${id}`);
    return res.data;
  } catch (err: any) {
    logger.error(`Error deleting device: ${err.message}`);
    throw err;
  }
};

export const fetchAlerts = async (query: string = '') => {
  try {
    const res = await alertingClient.get(`/alerts${query}`);
    return res.data;
  } catch (err: any) {
    logger.error(`Error fetching alerts: ${err.message}`);
    return { data: [], meta: {} };
  }
};

export const acknowledgeAlert = async (id: string) => {
  try {
    const res = await alertingClient.post(`/alerts/${id}/acknowledge`);
    return res.data;
  } catch (err: any) {
    logger.error(`Error acknowledging alert: ${err.message}`);
    throw err;
  }
};

export const resolveAlert = async (id: string) => {
  try {
    const res = await alertingClient.post(`/alerts/${id}/resolve`);
    return res.data;
  } catch (err: any) {
    logger.error(`Error resolving alert: ${err.message}`);
    throw err;
  }
};

export const fetchAnalyticsHourly = async (sensorId?: string) => {
  try {
    const url = sensorId ? `/analytics/hourly?sensor_id=${sensorId}` : '/analytics/hourly';
    const res = await analyticsClient.get(url);
    // analytics-service wraps the array in a data field
    return res.data.data || [];
  } catch (err: any) {
    logger.error(`Error fetching hourly analytics: ${err.message}`);
    return [];
  }
};

export const fetchAnalyticsDaily = async (sensorId?: string) => {
  try {
    const url = sensorId ? `/analytics/daily?sensor_id=${sensorId}` : '/analytics/daily';
    const res = await analyticsClient.get(url);
    // analytics-service wraps the array in a data field
    return res.data.data || [];
  } catch (err: any) {
    logger.error(`Error fetching daily analytics: ${err.message}`);
    return [];
  }
};

export const heartbeatDevice = async (sensorId: string) => {
  try {
    await deviceClient.put(`/devices/${sensorId}/heartbeat`);
  } catch (err: any) {
    logger.debug(`Failed to heartbeat device ${sensorId}: ${err.message}`);
  }
};
