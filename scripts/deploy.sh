#!/bin/bash

# Simple script to automate Kubernetes deployment using Helm

echo "Deploying Smart Campus Monitoring Platform..."

# Ensure Helm is installed
if ! command -v helm &> /dev/null
then
    echo "Helm could not be found. Please install it."
    exit 1
fi

# Deploy
helm upgrade --install smart-campus ./helm/smart-campus -f ./helm/smart-campus/values-prod.yaml --namespace smart-campus --create-namespace

echo "Deployment complete! Checking pod status..."
kubectl get pods -n smart-campus
