import React from 'react';
import { Grid, Card, CardContent, Typography, Box, CircularProgress, Chip, Table, TableBody, TableCell, TableHead, TableRow, Paper, Divider } from '@mui/material';
import { useGetSummaryQuery, useGetHealthQuery, useGetAlertsQuery } from '../store/slices/apiSlice';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { format } from 'date-fns';
import { Sensors as SensorsIcon, NotificationsActive as AlertIcon, ShowChart as TrendingUpIcon, PowerOff as OfflineIcon } from '@mui/icons-material';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';

const StatCard = ({ title, value, icon, color, trendData = [] }: { title: string, value: string | number, icon: any, color: string, trendData?: any[] }) => (
  <Card sx={{ height: '100%', borderTop: `4px solid ${color}`, display: 'flex', flexDirection: 'column' }}>
    <CardContent sx={{ flexGrow: 1, position: 'relative' }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography color="text.secondary" gutterBottom fontWeight="medium">{title}</Typography>
          <Typography variant="h3" component="div" sx={{ mt: 1 }}>{value}</Typography>
        </Box>
        <Box sx={{ p: 1.5, borderRadius: '50%', bgcolor: `${color}15`, color: color }}>
          {icon}
        </Box>
      </Box>
      {trendData.length > 0 && (
        <Box sx={{ height: 60, mt: 2, ml: -2, mr: -2, mb: -2 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <YAxis domain={['dataMin', 'dataMax']} hide />
              <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      )}
    </CardContent>
  </Card>
);

const DashboardPage = () => {
  const { data: summary, isLoading: summaryLoading } = useGetSummaryQuery(undefined, { pollingInterval: 60000 });
  const { data: alertsData, isLoading: alertsLoading } = useGetAlertsQuery('?limit=5');
  const { data: healthData, isLoading: healthLoading } = useGetHealthQuery(undefined);
  
  const { liveReadings, liveAlerts } = useSelector((state: RootState) => state.websocket);

  if (summaryLoading || alertsLoading || healthLoading) return <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>;

  // Mock trend data for sparklines
  const generateTrend = (base: number) => Array.from({ length: 15 }, () => ({ value: base + Math.random() * 10 - 5 }));

  const criticalAlerts = alertsData?.data?.filter((a: any) => a.severity === 'CRITICAL' && a.status === 'OPEN').length || 0;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" fontWeight="bold">Campus Command Center</Typography>
        <Box display="flex" gap={2}>
          {healthData && Object.entries(healthData).map(([service, info]: [string, any]) => (
            <Chip 
              key={service}
              size="small"
              label={service.replace(' Service', '')} 
              color={info.status === 'UP' ? 'success' : 'error'} 
              variant="outlined"
            />
          ))}
        </Box>
      </Box>
      
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Total Sensors" 
            value={summary?.totalDevices || 0} 
            icon={<SensorsIcon />} 
            color="#2196f3" 
            trendData={generateTrend(summary?.totalDevices || 100)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Online & Active" 
            value={summary?.onlineDevices || 0} 
            icon={<TrendingUpIcon />} 
            color="#4caf50" 
            trendData={generateTrend(summary?.onlineDevices || 80)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Offline Sensors" 
            value={summary?.offlineDevices || 0} 
            icon={<OfflineIcon />} 
            color="#f44336" 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Active Incidents" 
            value={summary?.totalAlerts || 0} 
            icon={<AlertIcon />} 
            color={criticalAlerts > 0 ? "#d32f2f" : "#ff9800"} 
            trendData={generateTrend(summary?.totalAlerts || 10)}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 0, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box p={2} borderBottom="1px solid rgba(255,255,255,0.1)">
              <Typography variant="h6">Live Telemetry Stream</Typography>
            </Box>
            <Box flexGrow={1} overflow="auto" p={0}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Time</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Sensor</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell align="right">Value</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {liveReadings.slice(0, 12).map((reading, i) => (
                    <TableRow key={i} hover>
                      <TableCell>{format(new Date(reading.timestamp), 'HH:mm:ss')}</TableCell>
                      <TableCell><Typography variant="body2" color="text.secondary">{reading.building || 'N/A'}</Typography></TableCell>
                      <TableCell>{reading.sensor_id}</TableCell>
                      <TableCell>
                        <Chip size="small" label={reading.type} variant="outlined" />
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                        {reading.value.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {liveReadings.length === 0 && (
                    <TableRow><TableCell colSpan={5} align="center" sx={{ py: 4 }}>Listening to MQTT stream...</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Box display="flex" flexDirection="column" gap={3} height="100%">
            <Paper sx={{ p: 0, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
              <Box p={2} borderBottom="1px solid rgba(255,255,255,0.1)" display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="h6">Critical Anomalies</Typography>
                {liveAlerts.length > 0 && (
                  <Chip size="small" color="error" label={`${liveAlerts.length} Active`} />
                )}
              </Box>
              <Box p={2} flexGrow={1} overflow="auto">
                {liveAlerts.length === 0 ? (
                  <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                    <Typography color="text.secondary">System nominal. No critical anomalies.</Typography>
                  </Box>
                ) : (
                  <Box display="flex" flexDirection="column" gap={1.5}>
                    {liveAlerts.slice(0, 5).map((alert, i) => (
                      <Box key={i} p={1.5} borderRadius={1} border="1px solid" borderColor={alert.severity === 'CRITICAL' ? 'error.dark' : 'warning.dark'} bgcolor={alert.severity === 'CRITICAL' ? 'rgba(211,47,47,0.1)' : 'rgba(237,108,2,0.1)'}>
                        <Box display="flex" justifyContent="space-between" mb={0.5}>
                          <Typography variant="subtitle2" fontWeight="bold">{alert.sensor_id}</Typography>
                          <Typography variant="caption">{format(new Date(alert.timestamp), 'HH:mm:ss')}</Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary" mb={1}>
                          {alert.type} threshold exceeded
                        </Typography>
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Chip size="small" label={alert.severity} color={alert.severity === 'CRITICAL' ? 'error' : 'warning'} />
                          <Typography fontWeight="bold" color="error.main">{alert.value.toFixed(2)}</Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>
            </Paper>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;
