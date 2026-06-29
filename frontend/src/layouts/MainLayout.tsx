import React, { useEffect, useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { 
  AppBar, Box, CssBaseline, Drawer, IconButton, List, ListItem, 
  ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography,
  Badge, Snackbar, Alert as MuiAlert
} from '@mui/material';
import { 
  Menu as MenuIcon, 
  Dashboard as DashboardIcon, 
  Sensors as SensorsIcon,
  Assessment as AssessmentIcon,
  NotificationsActive as NotificationsIcon,
  HealthAndSafety as HealthIcon,
  Logout as LogoutIcon,
  Business as BusinessIcon
} from '@mui/icons-material';
import { logout } from '../store/slices/authSlice';
import { setConnected, addLiveReading, addLiveAlert } from '../store/slices/websocketSlice';
import type { RootState } from '../store';

const drawerWidth = 240;

const MainLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'warning' | 'error' | 'info'>('info');
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (!token) return;

    // Connect WebSocket
    const socketUrl = import.meta.env.VITE_API_URL || '';
    const socket = io(socketUrl, {
      auth: { token }
    });

    socket.on('connect', () => {
      dispatch(setConnected(true));
      showToast('Connected to live data stream', 'success');
    });

    socket.on('disconnect', () => {
      dispatch(setConnected(false));
      showToast('Disconnected from live data stream', 'error');
    });

    socket.on('telemetry_update', (data) => {
      dispatch(addLiveReading(data));
    });

    socket.on('anomaly_alert', (data) => {
      dispatch(addLiveAlert(data));
      let sev: 'success' | 'warning' | 'error' | 'info' = 'warning';
      if (data.severity === 'CRITICAL') sev = 'error';
      else if (data.severity === 'LOW') sev = 'info';
      showToast(`${data.severity} Alert: ${data.sensor_id} - ${data.value.toFixed(2)}`, sev);
    });

    return () => {
      socket.disconnect();
    };
  }, [token, dispatch]);

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const showToast = (msg: string, severity: 'success'|'warning'|'error'|'info') => {
    setToastMessage(msg);
    setToastSeverity(severity);
  };

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Buildings', icon: <BusinessIcon />, path: '/buildings' },
    { text: 'Devices', icon: <SensorsIcon />, path: '/devices' },
    { text: 'Analytics', icon: <AssessmentIcon />, path: '/analytics' },
    { text: 'Alerts', icon: <NotificationsIcon />, path: '/alerts' },
    { text: 'System Health', icon: <HealthIcon />, path: '/health' },
  ];

  const drawer = (
    <div>
      <Toolbar>
        <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          Smart Campus
        </Typography>
      </Toolbar>
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton 
              selected={location.pathname === item.path}
              onClick={() => navigate(item.path)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <List sx={{ mt: 'auto', position: 'absolute', bottom: 0, width: '100%' }}>
        <ListItem disablePadding>
          <ListItemButton onClick={handleLogout}>
            <ListItemIcon><LogoutIcon /></ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </ListItem>
      </List>
    </div>
  );

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {menuItems.find(m => m.path === location.pathname)?.text || 'Smart Campus'}
          </Typography>
          
          <Typography variant="body2" sx={{ mr: 2 }}>
            Welcome, {user?.username}
          </Typography>
        </Toolbar>
      </AppBar>
      
      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` }, mt: 8, overflowY: 'auto' }}
      >
        <Outlet />
      </Box>

      <Snackbar 
        open={!!toastMessage} 
        autoHideDuration={4000} 
        onClose={() => setToastMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <MuiAlert severity={toastSeverity} sx={{ width: '100%' }}>
          {toastMessage}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
};

export default MainLayout;
