import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Grid, Paper, CircularProgress, Button, Chip, Switch } from '@mui/material';
import { useGetDevicesQuery, useGetAlertsQuery, useGetAnalyticsQuery, useUpdateDeviceMutation, useAcknowledgeAlertMutation, useResolveAlertMutation } from '../store/slices/apiSlice';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const DeviceDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const { data: devices, isLoading: devicesLoading } = useGetDevicesQuery(undefined);
  const { data: alertsData, isLoading: alertsLoading } = useGetAlertsQuery('?limit=50');
  const { data: analyticsData, isLoading: analyticsLoading } = useGetAnalyticsQuery(`?type=hourly&sensor_id=${id}`);
  
  const [updateDevice] = useUpdateDeviceMutation();
  const [acknowledge] = useAcknowledgeAlertMutation();
  const [resolve] = useResolveAlertMutation();

  const liveTelemetry = useSelector((state: any) => state.websocket.liveTelemetry);
  const user = useSelector((state: any) => state.auth.user);

  if (devicesLoading || alertsLoading || analyticsLoading) return <CircularProgress />;

  const device = devices?.find((d: any) => d.id === id);
  if (!device) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" color="error">Device not found</Typography>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/devices')} sx={{ mt: 2 }}>
          Back to Devices
        </Button>
      </Box>
    );
  }

  const liveData = liveTelemetry[device.id];
  const deviceAlerts = alertsData?.data?.filter((a: any) => a.sensor_id === id) || [];
  
  const formattedAnalytics = analyticsData?.map((d: any) => ({
    ...d,
    time: format(new Date(d.timestamp || d._time), 'HH:mm')
  })) || [];

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/devices')} sx={{ mr: 2 }}>
          Back
        </Button>
        <Typography variant="h4">Device Details: {device.id}</Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Metadata Card */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>Metadata</Typography>
            <Box sx={{ display: 'grid', gap: 1.5 }}>
              <Box display="flex" justifyContent="space-between">
                <Typography color="textSecondary">Building:</Typography>
                <Typography fontWeight="medium">{device.building}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography color="textSecondary">Floor:</Typography>
                <Typography fontWeight="medium">{device.floor || 'N/A'}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography color="textSecondary">Type:</Typography>
                <Chip size="small" label={device.type} />
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography color="textSecondary">Status:</Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  <Switch 
                    size="small"
                    color="success"
                    checked={device.status === 'online'} 
                    onChange={async (e) => {
                      const newStatus = e.target.checked ? 'online' : 'offline';
                      try {
                        await updateDevice({ ...device, status: newStatus }).unwrap();
                      } catch (err: any) {
                        alert('Failed to update status: ' + (err?.data?.error || err.message || JSON.stringify(err)));
                      }
                    }}
                  />
                  <Chip 
                    size="small" 
                    label={device.status} 
                    color={device.status === 'online' ? 'success' : (device.status === 'offline' ? 'error' : 'default')} 
                  />
                </Box>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography color="textSecondary">Last Seen:</Typography>
                <Typography>{device.last_seen ? format(new Date(device.last_seen), 'PPp') : 'Never'}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography color="textSecondary">Installed:</Typography>
                <Typography>{device.installation_date ? format(new Date(device.installation_date), 'PP') : 'N/A'}</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Live Reading Card */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="h6" gutterBottom>Live Reading</Typography>
            {liveData ? (
              <>
                <Typography variant="h2" color="primary">{liveData.value.toFixed(2)}</Typography>
                <Typography color="textSecondary" sx={{ mt: 1 }}>
                  Updated at {format(new Date(liveData.timestamp), 'HH:mm:ss')}
                </Typography>
              </>
            ) : (
              <Typography color="textSecondary">Waiting for telemetry...</Typography>
            )}
          </Paper>
        </Grid>

        {/* Alerts Card */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%', overflowY: 'auto' }}>
            <Typography variant="h6" gutterBottom>Recent Alerts</Typography>
            {deviceAlerts.length === 0 ? (
              <Typography color="textSecondary">No recent alerts for this sensor.</Typography>
            ) : (
              <Box sx={{ display: 'grid', gap: 1 }}>
                {deviceAlerts.map((alert: any) => (
                  <Paper key={alert.id} variant="outlined" sx={{ p: 1.5, borderColor: alert.severity === 'CRITICAL' ? 'error.main' : 'warning.main' }}>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="subtitle2">{alert.type}</Typography>
                      <Chip size="small" label={alert.status} color={alert.status === 'OPEN' ? 'error' : 'success'} />
                    </Box>
                    <Typography variant="body2">{alert.message}</Typography>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mt={1}>
                      <Typography variant="caption" color="textSecondary" display="block">
                        {format(new Date(alert.created_at), 'PPp')}
                      </Typography>
                      <Box display="flex" gap={1}>
                        {user?.role !== 'VIEWER' && alert.status === 'OPEN' && (
                          <Button size="small" variant="contained" color="warning" onClick={async () => {
                            try { await acknowledge(alert.id).unwrap(); } 
                            catch (e: any) { alert('Failed to acknowledge: ' + (e?.data?.error || e.message || JSON.stringify(e))); }
                          }}>Ack</Button>
                        )}
                        {user?.role !== 'VIEWER' && alert.status !== 'RESOLVED' && (
                          <Button size="small" variant="contained" color="success" onClick={async () => {
                            try { await resolve(alert.id).unwrap(); } 
                            catch (e: any) { alert('Failed to resolve: ' + (e?.data?.error || e.message || JSON.stringify(e))); }
                          }}>Resolve</Button>
                        )}
                      </Box>
                    </Box>
                  </Paper>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Historical Chart */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom>Historical Trend (Last 24h)</Typography>
            {formattedAnalytics.length === 0 ? (
              <Box display="flex" alignItems="center" justifyContent="center" height="100%">
                <Typography color="textSecondary">No historical data available for this sensor.</Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedAnalytics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="_value" stroke="#8884d8" name="Average Value" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DeviceDetailsPage;
