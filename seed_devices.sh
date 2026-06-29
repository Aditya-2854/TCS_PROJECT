#!/bin/bash
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor001", "name": "Lib-Electricity", "building": "Library", "floor": 1, "type": "Electricity", "status": "online"}' http://localhost:8080/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor005", "name": "AcadB-Elec", "building": "Academic Block B", "floor": 1, "type": "Electricity", "status": "online"}' http://localhost:8080/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor011", "name": "Cafe-Water", "building": "Cafeteria", "floor": 1, "type": "Water", "status": "online"}' http://localhost:8080/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor012", "name": "Cafe-AQI", "building": "Cafeteria", "floor": 1, "type": "Indoor Air Quality", "status": "online"}' http://localhost:8080/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor013", "name": "Sports-Elec", "building": "Sports Complex", "floor": 1, "type": "Electricity", "status": "online"}' http://localhost:8080/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor014", "name": "Auditorium-Temp", "building": "Auditorium", "floor": 1, "type": "Temperature", "status": "online"}' http://localhost:8080/devices
