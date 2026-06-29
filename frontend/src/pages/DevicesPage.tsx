import React, { useState } from 'react';
import { 
  Box, Typography, Paper, Table, TableBody, TableCell, TableHead, TableRow, 
  Chip, CircularProgress, Button, TextField, Dialog, DialogTitle, DialogContent, 
  DialogActions, MenuItem, IconButton, Tooltip, Switch
} from '@mui/material';
import { 
  useGetDevicesQuery, 
  useCreateDeviceMutation, 
  useDeleteDeviceMutation,
  useUpdateDeviceMutation,
  useHeartbeatDeviceMutation
} from '../store/slices/apiSlice';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import { useNavigate } from 'react-router-dom';

const BUILDINGS = ['Library', 'Academic Block A', 'Academic Block B', 'Administration Block', 'Hostel A', 'Hostel B', 'Laboratory', 'Computer Lab', 'Mechanical Lab', 'Electrical Lab', 'Cafeteria', 'Sports Complex', 'Auditorium', 'Main Gate', 'Parking', 'Research Center'];
const SENSOR_TYPES = ['Electricity', 'Water', 'Temperature', 'Humidity', 'Indoor Air Quality'];

const DevicesPage = () => {
  const { data: devices, isLoading } = useGetDevicesQuery(undefined);
  const [createDevice, { isLoading: isCreating }] = useCreateDeviceMutation();
  const [deleteDevice] = useDeleteDeviceMutation();
  const [updateDevice] = useUpdateDeviceMutation();
  const [heartbeatDevice] = useHeartbeatDeviceMutation();
  const user = useSelector((state: any) => state.auth.user);
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [openRegister, setOpenRegister] = useState(false);
  const [formData, setFormData] = useState({ id: '', building: '', floor: '', type: '', description: '' });

  const filteredDevices = devices?.filter((d: any) => 
    d.id.toLowerCase().includes(search.toLowerCase()) || 
    d.building.toLowerCase().includes(search.toLowerCase()) ||
    d.type.toLowerCase().includes(search.toLowerCase())
  );

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createDevice({
        ...formData,
        status: 'offline', // default
        installation_date: new Date().toISOString()
      }).unwrap();
      setOpenRegister(false);
      setFormData({ id: '', building: '', floor: '', type: '', description: '' });
    } catch (err: any) {
      console.error('Failed to register device', err);
      const msg = err?.data?.error || err?.error || 'Failed to register device. ID might already exist.';
      alert(`Registration failed: ${msg}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this device?')) {
      await deleteDevice(id);
    }
  };

  const handleWakeUp = async (id: string) => {
    try {
      await heartbeatDevice(id).unwrap();
    } catch (err: any) {
      console.error('Failed to wake up device', err);
    }
  };

  if (isLoading) return <CircularProgress />;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Registered Devices</Typography>
        {user?.role === 'ADMIN' && (
          <Button variant="contained" color="primary" onClick={() => setOpenRegister(true)}>
            Register New Device
          </Button>
        )}
      </Box>

      <TextField 
        label="Search Devices (ID, Building, Type)" 
        variant="outlined" 
        fullWidth 
        margin="normal"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 3 }}
      />

      {devices?.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: 'center' }}>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            No sensors have been registered yet.
          </Typography>
          <Typography color="textSecondary">
            Register a sensor to begin monitoring campus utilities.
          </Typography>
        </Paper>
      ) : (
        <Paper sx={{ width: '100%', overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Sensor ID</TableCell>
                <TableCell>Building</TableCell>
                <TableCell>Floor</TableCell>
                <TableCell>Sensor Type</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Last Seen</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredDevices?.map((device: any) => (
                <TableRow key={device.id} hover>
                  <TableCell>{device.id}</TableCell>
                  <TableCell>{device.building}</TableCell>
                  <TableCell>{device.floor || 'N/A'}</TableCell>
                  <TableCell>
                    <Chip size="small" label={device.type} />
                  </TableCell>
                  <TableCell>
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
                  </TableCell>
                  <TableCell>{device.last_seen ? format(new Date(device.last_seen), 'yyyy-MM-dd HH:mm:ss') : 'Never'}</TableCell>
                  <TableCell>
                    <Tooltip title="View Details">
                      <IconButton size="small" color="primary" onClick={() => navigate(`/devices/${device.id}`)}>
                        <VisibilityIcon />
                      </IconButton>
                    </Tooltip>
                    {user?.role === 'ADMIN' && (
                      <Tooltip title="Delete Device">
                        <IconButton size="small" color="error" onClick={() => handleDelete(device.id)}>
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {filteredDevices?.length === 0 && (
                <TableRow><TableCell colSpan={7} align="center">No devices match your search.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      )}

      {/* Registration Dialog */}
      <Dialog open={openRegister} onClose={() => setOpenRegister(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Register New Sensor</DialogTitle>
        <form onSubmit={handleRegister}>
          <DialogContent>
            <TextField
              margin="dense"
              label="Sensor ID (Unique)"
              fullWidth
              required
              value={formData.id}
              onChange={(e) => setFormData({ ...formData, id: e.target.value })}
            />
            <TextField
              margin="dense"
              label="Building"
              select
              fullWidth
              required
              value={formData.building}
              onChange={(e) => setFormData({ ...formData, building: e.target.value })}
            >
              {BUILDINGS.map((b) => <MenuItem key={b} value={b}>{b}</MenuItem>)}
            </TextField>
            <TextField
              margin="dense"
              label="Floor (e.g. Ground, 1st, 2nd)"
              fullWidth
              required
              value={formData.floor}
              onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
            />
            <TextField
              margin="dense"
              label="Sensor Type"
              select
              fullWidth
              required
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            >
              {SENSOR_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
            <TextField
              margin="dense"
              label="Description (Optional)"
              fullWidth
              multiline
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenRegister(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isCreating}>
              {isCreating ? 'Registering...' : 'Register'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default DevicesPage;
