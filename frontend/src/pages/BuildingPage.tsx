import React, { useMemo, useState } from 'react';
import { Box, Typography, Grid, Card, CardContent, CircularProgress, Chip, TextField, MenuItem, Button, CardActionArea } from '@mui/material';
import { useGetDevicesQuery, useGetAlertsQuery } from '../store/slices/apiSlice';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const BuildingPage = () => {
  const { data: devices, isLoading: devicesLoading } = useGetDevicesQuery(undefined);
  const { data: alertsResponse, isLoading: alertsLoading } = useGetAlertsQuery('?limit=1000');
  const liveTelemetry = useSelector((state: any) => state.websocket.liveTelemetry);
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [filterHealth, setFilterHealth] = useState('All');

  const isLoading = devicesLoading || alertsLoading;

  const buildingsData = useMemo(() => {
    if (!devices) return {};

    const data: Record<string, any> = {};

    devices.forEach((device: any) => {
      if (!data[device.building]) {
        data[device.building] = {
          name: device.building,
          totalSensors: 0,
          onlineSensors: 0,
          activeAlerts: 0,
          currentElectricity: 0,
          currentWater: 0,
        };
      }
      
      const b = data[device.building];
      b.totalSensors += 1;
      if (device.status === 'online') {
        b.onlineSensors += 1;
      }

      // Live metrics from websocket if available
      const latestReading = liveTelemetry[device.id];
      if (latestReading) {
        if (device.type === 'Electricity') b.currentElectricity += latestReading.value;
        if (device.type === 'Water') b.currentWater += latestReading.value;
      }
    });

    alertsResponse?.data?.forEach((alert: any) => {
      if (alert.status === 'OPEN' && data[alert.building]) {
        data[alert.building].activeAlerts += 1;
      }
    });

    return data;
  }, [devices, alertsResponse, liveTelemetry]);

  const buildingArray = Object.values(buildingsData);

  const filteredBuildings = buildingArray.filter((b: any) => {
    const matchesSearch = b.name.toLowerCase().includes(search.toLowerCase());
    if (filterHealth === 'Healthy') return matchesSearch && b.activeAlerts === 0;
    if (filterHealth === 'Alerts') return matchesSearch && b.activeAlerts > 0;
    return matchesSearch;
  });

  if (isLoading) return <CircularProgress />;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Campus Buildings Overview</Typography>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <TextField 
            label="Search Building" 
            variant="outlined" 
            fullWidth 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <TextField 
            label="Health Status" 
            select 
            fullWidth 
            value={filterHealth}
            onChange={(e) => setFilterHealth(e.target.value)}
          >
            <MenuItem value="All">All Statuses</MenuItem>
            <MenuItem value="Healthy">Healthy (No Alerts)</MenuItem>
            <MenuItem value="Alerts">Needs Attention (Active Alerts)</MenuItem>
          </TextField>
        </Grid>
      </Grid>

      {buildingArray.length === 0 ? (
        <Card sx={{ p: 5, textAlign: 'center' }}>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            No telemetry received yet.
          </Typography>
          <Typography color="textSecondary">
            Start the Sensor Simulator to begin monitoring campus buildings.
          </Typography>
        </Card>
      ) : filteredBuildings.length === 0 ? (
        <Typography color="textSecondary">No buildings match your filter criteria.</Typography>
      ) : (
        <Grid container spacing={3}>
          {filteredBuildings.map((building: any) => (
            <Grid item xs={12} md={6} lg={4} key={building.name}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardActionArea onClick={() => navigate(`/buildings/${encodeURIComponent(building.name)}`)} sx={{ height: '100%' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Typography variant="h5" fontWeight="bold">{building.name}</Typography>
                      <Chip 
                        label={building.activeAlerts > 0 ? 'Alert' : 'Healthy'} 
                        color={building.activeAlerts > 0 ? 'error' : 'success'} 
                        size="small"
                      />
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                      <Typography color="textSecondary">Sensors Online:</Typography>
                      <Typography fontWeight="bold">{building.onlineSensors} / {building.totalSensors}</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                      <Typography color="textSecondary">Total Electricity:</Typography>
                      <Typography fontWeight="bold">{building.currentElectricity.toFixed(1)} kW</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                      <Typography color="textSecondary">Total Water:</Typography>
                      <Typography fontWeight="bold">{building.currentWater.toFixed(1)} L/m</Typography>
                    </Box>
                    
                    {building.activeAlerts > 0 && (
                      <Box sx={{ mt: 2, p: 1, bgcolor: 'error.light', borderRadius: 1 }}>
                        <Typography color="error.contrastText" align="center" variant="body2">
                          {building.activeAlerts} Active Alerts
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default BuildingPage;
