# API Documentation

## Kong Gateway
The Kong Gateway routes all traffic via port `8000`.

### Device Service
- `POST /api/devices` - Register a new device.
- `GET /api/devices` - Get all devices.

### Ingestion Service
- Receives MQTT directly. REST API reserved for health checks.

### Analytics Service
- `GET /api/analytics` - Fetch historical telemetry aggregated data.

### Alerting Service
- `GET /api/alerts` - Fetch triggered alerts.
- `PUT /api/alerts/:id/acknowledge` - Acknowledge alert.
- `PUT /api/alerts/:id/resolve` - Resolve alert.

### Dashboard Service
- `POST /api/auth/login` - Returns JWT.
- `GET /api/dashboard/summary` - Returns aggregated health and system summary.
