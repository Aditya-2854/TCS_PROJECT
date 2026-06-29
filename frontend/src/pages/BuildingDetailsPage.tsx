import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Grid, Paper, CircularProgress, Button, Chip, Table, TableBody, TableCell, TableHead, TableRow, Switch } from '@mui/material';
import { useGetDevicesQuery, useGetAlertsQuery, useGetAnalyticsQuery, useUpdateDeviceMutation, useAcknowledgeAlertMutation, useResolveAlertMutation } from '../store/slices/apiSlice';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

const BuildingDetailsPage = () => {
  const { name } = useParams<{ name: string }>();
  const navigate = useNavigate();
  
  const { data: devices, isLoading: devicesLoading } = useGetDevicesQuery(undefined);
  const { data: alertsData, isLoading: alertsLoading } = useGetAlertsQuery('?limit=500');
  const [updateDevice] = useUpdateDeviceMutation();
  const [acknowledge] = useAcknowledgeAlertMutation();
  const [resolve] = useResolveAlertMutation();
  
  const liveTelemetry = useSelector((state: any) => state.websocket.liveTelemetry);
  const user = useSelector((state: any) => state.auth.user);

  if (devicesLoading || alertsLoading) return <CircularProgress />;

  const buildingDevices = devices?.filter((d: any) => d.building === name) || [];
  if (buildingDevices.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" color="error">Building not found or has no devices</Typography>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/buildings')} sx={{ mt: 2 }}>
          Back to Buildings
        </Button>
      </Box>
    );
  }

  const buildingAlerts = alertsData?.data?.filter((a: any) => a.building === name) || [];
  
  // Calculate live stats
  let totalElectricity = 0;
  let totalWater = 0;
  let avgTemp = 0;
  let tempCount = 0;
  let avgHum = 0;
  let humCount = 0;

  buildingDevices.forEach((device: any) => {
    const live = liveTelemetry[device.id];
    if (live) {
      if (device.type === 'Electricity') totalElectricity += live.value;
      if (device.type === 'Water') totalWater += live.value;
      if (device.type === 'Temperature') { avgTemp += live.value; tempCount++; }
      if (device.type === 'Humidity') { avgHum += live.value; humCount++; }
    }
  });

  if (tempCount > 0) avgTemp = avgTemp / tempCount;
  if (humCount > 0) avgHum = avgHum / humCount;

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/buildings')} sx={{ mr: 2 }}>
          Back
        </Button>
        <Typography variant="h4">{name} Dashboard</Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Quick Stats */}
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography color="textSecondary" gutterBottom>Electricity Load</Typography>
            <Typography variant="h3" color="primary">{totalElectricity.toFixed(1)} <Typography component="span" variant="h6">kW</Typography></Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography color="textSecondary" gutterBottom>Water Flow</Typography>
            <Typography variant="h3" color="info.main">{totalWater.toFixed(1)} <Typography component="span" variant="h6">L/m</Typography></Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography color="textSecondary" gutterBottom>Avg Temperature</Typography>
            <Typography variant="h3" color="warning.main">{avgTemp.toFixed(1)} <Typography component="span" variant="h6">°C</Typography></Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography color="textSecondary" gutterBottom>Active Alerts</Typography>
            <Typography variant="h3" color={buildingAlerts.filter((a: any) => a.status === 'OPEN').length > 0 ? 'error.main' : 'success.main'}>
              {buildingAlerts.filter((a: any) => a.status === 'OPEN').length}
            </Typography>
          </Paper>
        </Grid>

        {/* Building Devices Table */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>Building Sensors ({buildingDevices.length})</Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Sensor ID</TableCell>
                  <TableCell>Floor</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Live Value</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {buildingDevices.map((device: any) => {
                  const live = liveTelemetry[device.id];
                  return (
                    <TableRow key={device.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/devices/${device.id}`)}>
                      <TableCell>{device.id}</TableCell>
                      <TableCell>{device.floor || 'N/A'}</TableCell>
                      <TableCell><Chip size="small" label={device.type} /></TableCell>
                      <TableCell fontWeight="bold">{live ? live.value.toFixed(2) : '--'}</TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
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
                          <Chip size="small" label={device.status} color={device.status === 'online' ? 'success' : 'error'} />
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        {/* Building Alerts List */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%', overflowY: 'auto', maxHeight: 400 }}>
            <Typography variant="h6" gutterBottom>Active Alerts</Typography>
            {buildingAlerts.filter((a: any) => a.status === 'OPEN').length === 0 ? (
              <Typography color="textSecondary">No active alerts for this building.</Typography>
            ) : (
              <Box sx={{ display: 'grid', gap: 1 }}>
                {buildingAlerts.filter((a: any) => a.status === 'OPEN').map((alert: any) => (
                  <Paper key={alert.id} variant="outlined" sx={{ p: 1.5, borderColor: alert.severity === 'CRITICAL' ? 'error.main' : 'warning.main' }}>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="subtitle2">{alert.type}</Typography>
                      <Chip size="small" label={alert.sensor_id} />
                    </Box>
                    <Typography variant="body2" mb={1}>{alert.message}</Typography>
                    <Box display="flex" justifyContent="flex-end" gap={1}>
                      {user?.role !== 'VIEWER' && (
                        <Button size="small" variant="contained" color="warning" onClick={async () => {
                          try { await acknowledge(alert.id).unwrap(); } 
                          catch (e: any) { alert('Failed to acknowledge: ' + (e?.data?.error || e.message || JSON.stringify(e))); }
                        }}>Ack</Button>
                      )}
                      {user?.role !== 'VIEWER' && (
                        <Button size="small" variant="contained" color="success" onClick={async () => {
                          try { await resolve(alert.id).unwrap(); } 
                          catch (e: any) { alert('Failed to resolve: ' + (e?.data?.error || e.message || JSON.stringify(e))); }
                        }}>Resolve</Button>
                      )}
                    </Box>
                  </Paper>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BuildingDetailsPage;
