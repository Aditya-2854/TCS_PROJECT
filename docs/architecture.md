# Architecture Documentation

## Smart Campus Monitoring Platform

### Why Microservices
The Smart Campus Monitoring Platform is designed using a microservices architecture to ensure scalability, resilience, and maintainability. In a campus environment, different components (like data ingestion, analytics, and dashboarding) have different scaling requirements.
- **Separation of Concerns:** Each service is responsible for a single domain (e.g., Device Management vs. Telemetry Analytics).
- **Independent Scaling:** We can scale the sensor ingestion separately from the web dashboard.
- **Technology Agnostic:** Allows us to use Go for high-performance device handling, Python for sensor simulation (or AI later), and Node.js/React for the frontend.

### Why Redis
- **In-Memory Speed:** Device metadata needs to be accessed quickly, especially when validating incoming telemetry data. Redis provides sub-millisecond response times.
- **Key-Value Store:** The simple nature of device metadata (ID -> Attributes) maps perfectly to a Key-Value storage mechanism.
- **Future Capabilities:** Redis can also be used for caching, rate limiting, and pub/sub if needed in the future.

### Why MQTT (Eclipse Mosquitto)
- **Lightweight Protocol:** MQTT is designed specifically for IoT devices with limited bandwidth and battery life.
### Current Workflow (Part 1, 2, 3, 4 & 5)
1. **Device Registration:** Administrators register sensors via the `Device Service` REST APIs. Metadata is stored in `Redis`.
2. **Sensor Simulation:** The `Sensor Simulator` mimics real-world IoT sensors in the campus, generating telemetry and publishing it to `Mosquitto`.
3. **MQTT Broker:** `Mosquitto` acts as the central hub, receiving messages from the simulator.
4. **Telemetry Ingestion:** The `Ingestion Service` subscribes to wildcard topics on Mosquitto, validates JSON payloads, and persists them into `InfluxDB`.
5. **Event Broadcasting:** Upon successful storage, the `Ingestion Service` publishes a `telemetry.ingested` event to Apache `Kafka`.
6. **Real-time Anomaly Detection:** The `Analytics Service` Kafka Consumer listens to `telemetry.ingested`, triggering background Celery tasks that check against historical data in InfluxDB. If an anomaly is found, it publishes to `telemetry.anomaly`.
7. **Batch Aggregation:** An APScheduler triggers Celery workers to compute hourly and daily statistics, saving them back into InfluxDB.
8. **Alerting & Escalation:** The `Alerting Service` listens to `telemetry.anomaly`, applies a Redis cooldown, logs the alert in PostgreSQL, and dispatches Slack/Email notifications. Unresolved critical alerts are automatically escalated.
9. **Real-time Dashboard:** The `Dashboard Service` (Node.js/Express BFF) aggregates data from all internal services via REST APIs. It connects to the `React Frontend` via WebSocket (Socket.IO). It listens directly to the Kafka topics (`telemetry.ingested`, `telemetry.anomaly`) and instantly pushes live sensor values and alerts to the UI, bypassing the need for HTTP polling.

### Data Flow Diagram

```mermaid
sequenceDiagram
    participant S as Sensors (Simulator)
    participant M as Mosquitto MQTT
    participant I as Ingestion Service
    participant DB as InfluxDB
    participant K as Kafka
    participant A as Analytics Service
    participant C as Celery Workers
    participant AL as Alerting Service
    participant PG as PostgreSQL
    participant DS as Dashboard Service
    participant UI as React Frontend

    S->>M: Publish Telemetry
    M->>I: MQTT Subscribe
    I->>DB: Store Raw Telemetry
    I->>K: Publish `telemetry.ingested`
    K->>A: Kafka Consumer
    A->>C: Trigger Anomaly Task
    C->>DB: Read Recent History
    C->>K: Publish `telemetry.anomaly` (if detected)
    
    K->>AL: Consume `telemetry.anomaly`
    AL->>AL: Evaluate Cooldown (Redis)
    AL->>PG: Store Alert History
    AL->>AL: Send Notifications (Slack/Email)
    
    K->>DS: Consume `telemetry.ingested` & `anomaly`
    DS->>DS: JWT Auth
    DS-->>UI: WebSocket Broadcast
    UI->>UI: Redux State Update (Live Charts)
    
    note over DS,UI: Client requests page data
    UI->>DS: REST GET /dashboard/summary
    DS->>DB: Fetch Aggregations (via Analytics MS)
    DS-->>UI: Return Summary
```

### Why InfluxDB
- Designed specifically for Time-Series Data (TSDB).
- Handles high write loads natively.
- Powerful aggregation window functions via Flux language.

### Why Kafka & Celery
- **Decoupled Architecture:** Kafka broadcasts events so multiple independent consumers can read the same stream without affecting the producer.
- **Asynchronous Processing:** Celery offloads heavy mathematical aggregations and data retrieval from the API layer to dedicated background workers, scaling horizontally.

### High-Level Architecture Diagram

```mermaid
graph TD
    Client[Web Client] --> Kong[Kong API Gateway]
    Kong --> DS[Dashboard Service]
    Kong --> DevS[Device Service]
    Kong --> AnalS[Analytics Service]
    Kong --> AlertS[Alerting Service]
    
    Sensors[IoT Sensors] --> Mosq[MQTT Broker]
    Mosq --> IngS[Ingestion Service]
    IngS --> Influx[(InfluxDB)]
    IngS --> Kafka[Kafka Event Bus]
    
    Kafka --> AnalS
    Kafka --> AlertS
    Kafka --> DS
    
    AnalS --> Redis[(Redis Cache)]
    DevS --> Redis
    AlertS --> PG[(PostgreSQL)]
```

### Deployment Diagram

```mermaid
graph LR
    subgraph Kubernetes Cluster
        subgraph Ingress Layer
            IngressController --> Kong
        end
        
        subgraph Application Layer
            Kong --> DevPods[Device Pods]
            Kong --> DashboardPods[Dashboard Pods]
            Kong --> AnalyticsPods[Analytics Pods]
        end
        
        subgraph Data Layer
            DevPods --> Redis
            AnalyticsPods --> InfluxDB
        end
        
        subgraph Observability
            Prometheus --> Grafana
            Promtail --> Loki
            Jaeger
        end
    end
```

### Future Expansion
- **Orchestration:** Migration from Docker Compose to Kubernetes for production deployment (Completed).
