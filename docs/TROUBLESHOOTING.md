# Troubleshooting

- **WebSockets Not Connecting:** Ensure Kong Gateway is forwarding `Upgrade` headers.
- **No Telemetry showing:** Check if `sensor-simulator` is running. Check `Mosquitto` logs.
- **Kafka Consumer Lag:** Increase replicas of `analytics-service` using `kubectl scale`.
- **Database connection issues:** Ensure `smart_campus_alerts` schema exists in Postgres.

# Performance Report

A load test script `performance/load-test.js` is provided using `k6`.
- **Target:** 500 requests/second.
- **Latency Limit:** p(95) < 500ms.
- **Error Rate Limit:** < 1%.

Run the test locally:
```bash
k6 run performance/load-test.js
```

# Security

- **API Gateway:** Kong rate limits to 100 req/min/IP.
- **Authentication:** JWT is required for all Dashboard REST and WebSocket connections.
- **CORS:** Allowed strictly for frontend domains in production.
- **Dependency Scans:** Integrated in GitHub Actions CI/CD.
