import requests
import time

SENSORS = [
    {"id": "sensor001", "name": "Lib-Electricity", "building": "Library", "floor": "0", "type": "Electricity"},
    {"id": "sensor002", "name": "Lib-Water", "building": "Library", "floor": "1", "type": "Water"},
    {"id": "sensor003", "name": "AcadA-Temp", "building": "Academic Block A", "floor": "2", "type": "Temperature"},
    {"id": "sensor004", "name": "AcadA-Hum", "building": "Academic Block A", "floor": "3", "type": "Humidity"},
    {"id": "sensor005", "name": "AcadB-Elec", "building": "Academic Block B", "floor": "0", "type": "Electricity"},
    {"id": "sensor006", "name": "HostelA-Water", "building": "Hostel A", "floor": "-1", "type": "Water"},
    {"id": "sensor007", "name": "HostelB-Elec", "building": "Hostel B", "floor": "-1", "type": "Electricity"},
    {"id": "sensor008", "name": "Admin-AQI", "building": "Administration Block", "floor": "1", "type": "Indoor Air Quality"},
    {"id": "sensor009", "name": "Lab-Elec", "building": "Computer Lab", "floor": "1", "type": "Electricity"},
    {"id": "sensor010", "name": "Lab-Temp", "building": "Computer Lab", "floor": "1", "type": "Temperature"},
    {"id": "sensor011", "name": "Cafe-Water", "building": "Cafeteria", "floor": "0", "type": "Water"},
    {"id": "sensor012", "name": "Cafe-AQI", "building": "Cafeteria", "floor": "0", "type": "Indoor Air Quality"},
    {"id": "sensor013", "name": "Sports-Elec", "building": "Sports Complex", "floor": "0", "type": "Electricity"},
    {"id": "sensor014", "name": "Auditorium-Temp", "building": "Auditorium", "floor": "0", "type": "Temperature"}
]

for s in SENSORS:
    try:
        s["status"] = "online"
        res = requests.post("http://localhost:8085/devices", json=s)
        if res.status_code not in (200, 201):
            print(f"Failed to create {s['id']}: {res.text}")
        else:
            print(f"Created {s['id']}")
    except Exception as e:
        print(f"Error {s['id']}: {e}")
