# Deployment Guide

## Prerequisites
- Kubernetes 1.25+
- Helm 3+
- Kong Ingress Controller (optional but recommended)

## Steps
1. Configure `values-prod.yaml` in `helm/smart-campus/`.
2. Run `./scripts/deploy.sh`.
3. Verify deployment using `kubectl get pods -n smart-campus`.

## Scaling
To scale a specific microservice:
```bash
kubectl scale deployment campus-analytics-service --replicas=5 -n smart-campus
```
Or rely on the provided HPA configurations.
