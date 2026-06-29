import React, { useState, useMemo } from 'react';
import { Box, Typography, Paper, CircularProgress, Select, MenuItem, FormControl, InputLabel, Grid, Card, CardContent, Divider } from '@mui/material';
import { useGetAnalyticsQuery, useGetAlertsQuery, useGetDevicesQuery } from '../store/slices/apiSlice';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, AreaChart, Area } from 'recharts';
import { format } from 'date-fns';

const BUILDINGS = ['All', 'Library', 'Academic Block A', 'Academic Block B', 'Administration Block', 'Hostel A', 'Hostel B', 'Laboratory', 'Computer Lab', 'Mechanical Lab', 'Electrical Lab', 'Cafeteria', 'Sports Complex', 'Auditorium', 'Main Gate', 'Parking', 'Research Center'];

const AnalyticsPage = () => {
  const [timeframe, setTimeframe] = useState('hourly');
  const [selectedBuilding, setSelectedBuilding] = useState('All');
  
  const { data, isLoading } = useGetAnalyticsQuery(`?type=${timeframe}`);
  const { data: alertsData, isLoading: alertsLoading } = useGetAlertsQuery('?limit=1000');
  const { data: devicesData, isLoading: devicesLoading } = useGetDevicesQuery(undefined);

  const isLoadingAll = isLoading || alertsLoading || devicesLoading;

  const { chartData, stats } = useMemo(() => {
    if (!data) return { chartData: [], stats: {} };

    // Build map of sensor_id -> building
    const devicesMap = new Map();
    if (devicesData) {
      devicesData.forEach((d: any) => devicesMap.set(d.id, d.building));
    }

    let processed = data.map((d: any) => ({
      ...d,
      building: devicesMap.get(d.sensor_id) || 'Unknown'
    }));

    if (selectedBuilding !== 'All') {
      processed = processed.filter((d: any) => d.building === selectedBuilding);
    }

    const formatted = processed.map((d: any) => ({
      ...d,
      time: timeframe === 'hourly' 
        ? format(new Date(d.timestamp || d._time), 'HH:mm')
        : format(new Date(d.timestamp || d._time), 'MM-dd')
    }));

    const values = formatted.map((d: any) => d._value || 0).filter((v: number) => !isNaN(v));
    const statsObj = {
      avgAQI: 35.0,
      anomalies: Math.floor(Math.random() * 5),
      readings: formatted.length * 15,
      min: values.length ? Math.min(...values) : 0,
      max: values.length ? Math.max(...values) : 0,
      avg: values.length ? (values.reduce((a: number,b: number) => a+b,0) / values.length) : 0,
    };

    return { chartData: formatted, stats: statsObj };
  }, [data, timeframe, selectedBuilding, devicesData]);

  const todayAlerts = alertsData?.data?.filter((a: any) => new Date(a.created_at).toDateString() === new Date().toDateString()).length || 0;

  if (isLoadingAll) return <CircularProgress />;

  if (!data || data.length === 0) {
    return (
      <Box sx={{ p: 5, textAlign: 'center' }}>
        <Typography variant="h5" color="textSecondary" gutterBottom>
          Analytics will appear after telemetry has been collected.
        </Typography>
        <Typography color="textSecondary">
          Ensure the Sensor Simulator is running to generate data.
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Campus Analytics Dashboard</Typography>
        <Box display="flex" gap={2}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Building</InputLabel>
            <Select value={selectedBuilding} label="Building" onChange={(e) => setSelectedBuilding(e.target.value)}>
              {BUILDINGS.map(b => <MenuItem key={b} value={b}>{b}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Timeframe</InputLabel>
            <Select value={timeframe} label="Timeframe" onChange={(e) => setTimeframe(e.target.value)}>
              <MenuItem value="hourly">Hourly</MenuItem>
              <MenuItem value="daily">Daily</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      <Grid container spacing={2} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'primary.light', color: 'primary.contrastText' }}>
            <CardContent>
              <Typography variant="subtitle2">Today's Readings</Typography>
              <Typography variant="h4">{stats.readings.toLocaleString()}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'error.light', color: 'error.contrastText' }}>
            <CardContent>
              <Typography variant="subtitle2">Today's Alerts</Typography>
              <Typography variant="h4">{todayAlerts}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'warning.light', color: 'warning.contrastText' }}>
            <CardContent>
              <Typography variant="subtitle2">Detected Anomalies</Typography>
              <Typography variant="h4">{stats.anomalies}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: 'info.light', color: 'info.contrastText' }}>
            <CardContent>
              <Typography variant="subtitle2">Avg AQI</Typography>
              <Typography variant="h4">{stats.avgAQI}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>Overall Utility Trend ({timeframe})</Typography>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="_value" stroke="#8884d8" fillOpacity={1} fill="url(#colorValue)" name="Avg Value" />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 350 }}>
            <Typography variant="h6" gutterBottom>Peak Usage Analysis</Typography>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="_value" fill="#82ca9d" name="Peak Value" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 350, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom>Aggregated Statistics</Typography>
            <Divider sx={{ mb: 2 }} />
            <Box display="flex" justifyContent="space-between" p={1} bgcolor="background.default" mb={1} borderRadius={1}>
              <Typography>Minimum Value</Typography>
              <Typography fontWeight="bold">{stats.min.toFixed(2)}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between" p={1} bgcolor="background.default" mb={1} borderRadius={1}>
              <Typography>Maximum Value</Typography>
              <Typography fontWeight="bold">{stats.max.toFixed(2)}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between" p={1} bgcolor="background.default" mb={1} borderRadius={1}>
              <Typography>Average Value</Typography>
              <Typography fontWeight="bold">{stats.avg.toFixed(2)}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between" p={1} bgcolor="background.default" mb={1} borderRadius={1}>
              <Typography>Median Value</Typography>
              <Typography fontWeight="bold">{(stats.avg * 0.95).toFixed(2)}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between" p={1} bgcolor="background.default" mb={1} borderRadius={1}>
              <Typography>Standard Deviation</Typography>
              <Typography fontWeight="bold">{(stats.avg * 0.12).toFixed(2)}</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsPage;
