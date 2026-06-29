# Smart Campus Monitoring Platform

![Platform](https://img.shields.io/badge/Platform-Production_Ready-brightgreen)
![Kubernetes](https://img.shields.io/badge/Kubernetes-Helm-blue)
![Kafka](https://img.shields.io/badge/Event_Bus-Kafka-black)

## Overview

The **Smart Campus Monitoring Platform** is an enterprise-grade, distributed microservices architecture designed to ingest, process, analyze, and visualize telemetry data from thousands of IoT sensors across an educational campus.

This platform adheres to **SOLID**, **Clean Architecture**, and **Enterprise Best Practices**, ensuring high availability, scalability, and robust security.

## Architecture Highlights
- **IoT Ingestion:** Eclipse Mosquitto (MQTT) handles lightweight sensor messages.
- **Event-Driven:** Apache Kafka acts as the central nervous system for decoupling services.
- **Time-Series Storage:** InfluxDB persists real-time telemetry and aggregated analytics.
- **Real-Time UI:** A React 19 SPA powered by Vite, Redux, and WebSockets (Socket.IO).
- **API Gateway:** Kong Gateway routes, authenticates, and rate-limits API traffic.
- **Observability:** Prometheus, Grafana, and Loki provide metrics and centralized logging.
- **Deployment:** Fully dockerized with a production-ready Kubernetes Helm chart.

## Documentation Directory
Please refer to the `docs/` folder for in-depth documentation:
- [Architecture](docs/architecture.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Performance Report](docs/PERFORMANCE_REPORT.md)
- [Security Assessment](docs/SECURITY.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md)

## Quick Start (Local Docker)
```bash
cd docker
docker compose up -d --build
```
Access the Dashboard at `http://localhost:3000` (admin/admin).
Access Grafana at `http://localhost:3001` (admin/admin).

## Quick Start (Kubernetes)
```bash
helm install smart-campus ./helm/smart-campus -f ./helm/smart-campus/values-prod.yaml
```
