import React, { useState } from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableHead, TableRow, Chip, Button, CircularProgress, Tabs, Tab, Grid, Card, CardContent } from '@mui/material';
import { useGetAlertsQuery, useAcknowledgeAlertMutation, useResolveAlertMutation } from '../store/slices/apiSlice';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const AlertsPage = () => {
  const { data, isLoading } = useGetAlertsQuery('?limit=200');
  const user = useSelector((state: any) => state.auth.user);
  const [acknowledge] = useAcknowledgeAlertMutation();
  const [resolve] = useResolveAlertMutation();
  const [tabIndex, setTabIndex] = useState(0);

  if (isLoading) return <Box display="flex" justifyContent="center" p={5}><CircularProgress /></Box>;

  const alerts = data?.data || [];
  
  const openAlerts = alerts.filter((a: any) => a.status === 'OPEN');
  const ackAlerts = alerts.filter((a: any) => a.status === 'ACKNOWLEDGED');
  const resolvedAlerts = alerts.filter((a: any) => a.status === 'RESOLVED');

  const getDisplayedAlerts = () => {
    if (tabIndex === 0) return openAlerts;
    if (tabIndex === 1) return ackAlerts;
    if (tabIndex === 2) return resolvedAlerts;
    return alerts;
  };

  const severityData = [
    { name: 'Critical', value: openAlerts.filter((a: any) => a.severity === 'CRITICAL').length, color: '#d32f2f' },
    { name: 'High', value: openAlerts.filter((a: any) => a.severity === 'HIGH').length, color: '#ed6c02' },
    { name: 'Medium', value: openAlerts.filter((a: any) => a.severity === 'MEDIUM').length, color: '#0288d1' }
  ].filter(d => d.value > 0);

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Incident Management</Typography>
        <Chip color="error" label={`${openAlerts.length} Active Incidents`} />
      </Box>

      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <Typography variant="h6" gutterBottom>Active Severity Distribution</Typography>
              {severityData.length === 0 ? (
                <Box height={200} display="flex" alignItems="center" justifyContent="center">
                  <Typography color="text.secondary">No active alerts.</Typography>
                </Box>
              ) : (
                <Box height={200}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={severityData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                        {severityData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <Card sx={{ bgcolor: 'error.main', color: 'white', height: '100%' }}>
                <CardContent>
                  <Typography variant="subtitle2">Open</Typography>
                  <Typography variant="h3">{openAlerts.length}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ bgcolor: 'warning.main', color: 'white', height: '100%' }}>
                <CardContent>
                  <Typography variant="subtitle2">Acknowledged</Typography>
                  <Typography variant="h3">{ackAlerts.length}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ bgcolor: 'success.main', color: 'white', height: '100%' }}>
                <CardContent>
                  <Typography variant="subtitle2">Resolved (24h)</Typography>
                  <Typography variant="h3">{resolvedAlerts.length}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        <Tabs 
          value={tabIndex} 
          onChange={(_, newValue) => setTabIndex(newValue)} 
          indicatorColor="primary" 
          textColor="primary"
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2, pt: 1 }}
        >
          <Tab label={`Open (${openAlerts.length})`} />
          <Tab label={`Acknowledged (${ackAlerts.length})`} />
          <Tab label={`Resolved (${resolvedAlerts.length})`} />
          <Tab label={`All (${alerts.length})`} />
        </Tabs>
        
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Time Detected</TableCell>
              <TableCell>Building</TableCell>
              <TableCell>Sensor</TableCell>
              <TableCell>Severity</TableCell>
              <TableCell>Message</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {getDisplayedAlerts().map((alert: any) => (
              <TableRow key={alert.id} hover>
                <TableCell>{format(new Date(alert.created_at || alert.createdAt), 'MMM dd, HH:mm:ss')}</TableCell>
                <TableCell><Typography fontWeight="medium">{alert.building}</Typography></TableCell>
                <TableCell>{alert.sensor_id || alert.sensorId}</TableCell>
                <TableCell>
                  <Chip size="small" label={alert.severity} color={alert.severity === 'CRITICAL' ? 'error' : alert.severity === 'HIGH' ? 'warning' : 'info'} />
                </TableCell>
                <TableCell>{alert.message}</TableCell>
                <TableCell>
                  <Chip 
                    size="small" 
                    variant="outlined" 
                    label={alert.status} 
                    color={alert.status === 'RESOLVED' ? 'success' : alert.status === 'OPEN' ? 'error' : 'warning'} 
                  />
                </TableCell>
                <TableCell align="right">
                  {user?.role !== 'VIEWER' && alert.status === 'OPEN' && (
                    <Button size="small" variant="contained" color="warning" onClick={async () => {
                      try { await acknowledge(alert.id).unwrap(); } 
                      catch (e: any) { alert('Failed to acknowledge: ' + (e?.data?.error || e.message || JSON.stringify(e))); }
                    }} sx={{ mr: 1 }}>Ack</Button>
                  )}
                  {user?.role !== 'VIEWER' && alert.status !== 'RESOLVED' && (
                    <Button size="small" variant="contained" color="success" onClick={async () => {
                      try { await resolve(alert.id).unwrap(); } 
                      catch (e: any) { alert('Failed to resolve: ' + (e?.data?.error || e.message || JSON.stringify(e))); }
                    }}>Resolve</Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {getDisplayedAlerts().length === 0 && (
              <TableRow><TableCell colSpan={7} align="center" sx={{ py: 5 }}>No incidents found in this category.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
};

export default AlertsPage;
