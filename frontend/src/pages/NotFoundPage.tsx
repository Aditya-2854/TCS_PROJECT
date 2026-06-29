import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <Typography variant="h1" color="primary">404</Typography>
      <Typography variant="h5" sx={{ mb: 4 }}>Page Not Found</Typography>
      <Button variant="contained" onClick={() => navigate('/')}>Return Home</Button>
    </Box>
  );
};

export default NotFoundPage;
