#!/bin/bash
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor001", "name": "Lib-Electricity", "building": "Library", "floor": "0", "type": "Electricity", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor002", "name": "Lib-Water", "building": "Library", "floor": "1", "type": "Water", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor003", "name": "AcadA-Temp", "building": "Academic Block A", "floor": "2", "type": "Temperature", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor004", "name": "AcadA-Hum", "building": "Academic Block A", "floor": "3", "type": "Humidity", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor005", "name": "AcadB-Elec", "building": "Academic Block B", "floor": "0", "type": "Electricity", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor006", "name": "HostelA-Water", "building": "Hostel A", "floor": "-1", "type": "Water", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor007", "name": "HostelB-Elec", "building": "Hostel B", "floor": "-1", "type": "Electricity", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor008", "name": "Admin-AQI", "building": "Administration Block", "floor": "1", "type": "Indoor Air Quality", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor009", "name": "Lab-Elec", "building": "Computer Lab", "floor": "1", "type": "Electricity", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor010", "name": "Lab-Temp", "building": "Computer Lab", "floor": "1", "type": "Temperature", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor011", "name": "Cafe-Water", "building": "Cafeteria", "floor": "0", "type": "Water", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor012", "name": "Cafe-AQI", "building": "Cafeteria", "floor": "0", "type": "Indoor Air Quality", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor013", "name": "Sports-Elec", "building": "Sports Complex", "floor": "0", "type": "Electricity", "status": "online"}' http://localhost:8085/devices
curl -X POST -H "Content-Type: application/json" -d '{"id": "sensor014", "name": "Auditorium-Temp", "building": "Auditorium", "floor": "0", "type": "Temperature", "status": "online"}' http://localhost:8085/devices
