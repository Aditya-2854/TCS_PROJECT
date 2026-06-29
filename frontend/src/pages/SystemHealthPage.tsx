import React from 'react';
import { Box, Typography, Card, CardContent, Grid, Chip, CircularProgress, IconButton, Divider } from '@mui/material';
import { useGetHealthQuery } from '../store/slices/apiSlice';
import { Refresh as RefreshIcon } from '@mui/icons-material';

const SystemHealthPage = () => {
  const { data: healthData, isLoading, refetch, isFetching } = useGetHealthQuery(undefined);

  if (isLoading) return <Box display="flex" justifyContent="center" p={5}><CircularProgress /></Box>;

  // healthData might be old format or new format depending on whether the backend has reloaded.
  // We'll safely fallback to empty objects if the structure isn't what we expect yet.
  const microservices = healthData?.microservices || healthData || {};
  const infraStatus = healthData?.infrastructure || {};

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4">Operations & Observability</Typography>
        <IconButton onClick={() => refetch()} disabled={isFetching}>
          <RefreshIcon />
        </IconButton>
      </Box>

      <Typography variant="h6" gutterBottom>Microservices Health</Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {Object.entries(microservices).map(([service, info]: [string, any]) => {
          if (service === 'infrastructure' || service === 'microservices') return null; // Avoid rendering if old format
          return (
            <Grid item xs={12} sm={6} md={3} key={service}>
              <Card sx={{ height: '100%', borderTop: info?.status === 'UP' ? '4px solid #4caf50' : '4px solid #f44336' }}>
                <CardContent>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>{service}</Typography>
                    <Chip 
                      label={info?.status || 'UNKNOWN'} 
                      color={info?.status === 'UP' ? 'success' : 'error'} 
                      size="small" 
                    />
                  </Box>
                  {info?.status === 'UP' ? (
                    <Typography variant="body2" color="text.secondary">
                      Service is fully operational.
                    </Typography>
                  ) : (
                    <Typography variant="body2" color="error">
                      {info?.error || 'Service is unreachable.'}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Divider sx={{ mb: 4 }} />

      <Typography variant="h6" gutterBottom>Infrastructure & Cluster Status</Typography>
      {Object.keys(infraStatus).length === 0 ? (
        <Typography color="text.secondary">Waiting for infrastructure metrics to be aggregated...</Typography>
      ) : (
        <Grid container spacing={3}>
          {Object.entries(infraStatus).map(([infra, info]: [string, any]) => (
            <Grid item xs={12} sm={6} md={4} key={infra}>
              <Card sx={{ height: '100%', bgcolor: 'rgba(255,255,255,0.05)' }}>
                <CardContent>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                    <Typography variant="subtitle2" color="text.secondary">{infra}</Typography>
                    <Box 
                      sx={{ 
                        width: 10, height: 10, borderRadius: '50%', 
                        bgcolor: info?.status === 'UP' ? 'success.main' : 'error.main',
                        boxShadow: `0 0 8px ${info?.status === 'UP' ? '#4caf50' : '#f44336'}`
                      }} 
                    />
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {info?.details || 'No details available'}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default SystemHealthPage;
