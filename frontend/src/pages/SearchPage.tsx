import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Box, Typography, Card, CardContent, CircularProgress, Chip, Grid } from '@mui/material';
import { useGetDevicesQuery, useGetAlertsQuery } from '../store/slices/apiSlice';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q')?.toLowerCase() || '';

  const { data: devices, isLoading: devicesLoading } = useGetDevicesQuery(undefined);
  const { data: alertsResponse, isLoading: alertsLoading } = useGetAlertsQuery('?limit=1000');

  const isLoading = devicesLoading || alertsLoading;

  const filteredDevices = useMemo(() => {
    if (!devices || !query) return [];
    return devices.filter((d: any) => 
      d.id.toLowerCase().includes(query) || 
      d.building.toLowerCase().includes(query) ||
      d.type.toLowerCase().includes(query)
    );
  }, [devices, query]);

  const filteredAlerts = useMemo(() => {
    if (!alertsResponse?.data || !query) return [];
    return alertsResponse.data.filter((a: any) => 
      a.id.toLowerCase().includes(query) || 
      a.building.toLowerCase().includes(query) ||
      (a.sensor_id || a.sensorId || '').toLowerCase().includes(query) ||
      a.severity.toLowerCase().includes(query)
    );
  }, [alertsResponse, query]);

  if (isLoading) return <CircularProgress />;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Search Results for "{query}"</Typography>
      
      <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>Devices ({filteredDevices.length})</Typography>
      <Grid container spacing={2}>
        {filteredDevices.map((device: any) => (
          <Grid item xs={12} sm={6} md={4} key={device.id}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" fontWeight="bold">{device.id}</Typography>
                <Typography color="textSecondary">{device.building} - {device.type}</Typography>
                <Chip size="small" label={device.status} color={device.status === 'online' ? 'success' : 'error'} sx={{ mt: 1 }}/>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>Alerts ({filteredAlerts.length})</Typography>
      <Grid container spacing={2}>
        {filteredAlerts.map((alert: any) => (
          <Grid item xs={12} sm={6} md={4} key={alert.id}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" fontWeight="bold">{alert.building} - {alert.sensorId}</Typography>
                <Chip size="small" label={alert.severity} color={alert.severity === 'CRITICAL' ? 'error' : 'warning'} sx={{ mt: 1, mr: 1 }}/>
                <Chip size="small" label={alert.status} variant="outlined" sx={{ mt: 1 }}/>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

    </Box>
  );
};

export default SearchPage;
