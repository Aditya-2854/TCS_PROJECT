import os
import time
import json
import random
from datetime import datetime
import paho.mqtt.client as mqtt
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

MQTT_HOST = os.getenv("MQTT_HOST", "localhost")
MQTT_PORT = int(os.getenv("MQTT_PORT", 1883))

# Define some mock sensors
SENSORS = [
    {"id": "sensor001", "building": "Library", "floor": "Ground", "type": "Electricity", "base_val": 45.0, "variance": 10.0},
    {"id": "sensor002", "building": "Library", "floor": "1st", "type": "Water", "base_val": 15.0, "variance": 5.0},
    {"id": "sensor003", "building": "Academic Block A", "floor": "2nd", "type": "Temperature", "base_val": 22.0, "variance": 2.0},
    {"id": "sensor004", "building": "Academic Block A", "floor": "3rd", "type": "Humidity", "base_val": 45.0, "variance": 10.0},
    {"id": "sensor005", "building": "Academic Block B", "floor": "Ground", "type": "Electricity", "base_val": 80.0, "variance": 20.0},
    {"id": "sensor006", "building": "Hostel A", "floor": "All", "type": "Water", "base_val": 120.0, "variance": 30.0},
    {"id": "sensor007", "building": "Hostel B", "floor": "All", "type": "Electricity", "base_val": 60.0, "variance": 15.0},
    {"id": "sensor008", "building": "Administration Block", "floor": "1st", "type": "Indoor Air Quality", "base_val": 40.0, "variance": 10.0},
    {"id": "sensor009", "building": "Computer Lab", "floor": "1st", "type": "Electricity", "base_val": 150.0, "variance": 25.0},
    {"id": "sensor010", "building": "Computer Lab", "floor": "1st", "type": "Temperature", "base_val": 19.0, "variance": 1.0},
    {"id": "sensor011", "building": "Cafeteria", "floor": "Ground", "type": "Water", "base_val": 85.0, "variance": 20.0},
    {"id": "sensor012", "building": "Cafeteria", "floor": "Ground", "type": "Indoor Air Quality", "base_val": 60.0, "variance": 15.0},
    {"id": "sensor013", "building": "Sports Complex", "floor": "Ground", "type": "Electricity", "base_val": 90.0, "variance": 10.0},
    {"id": "sensor014", "building": "Auditorium", "floor": "Ground", "type": "Temperature", "base_val": 21.0, "variance": 2.0},
]

def on_connect(client, userdata, flags, rc):
    if rc == 0:
        print(f"Connected successfully to MQTT Broker at {MQTT_HOST}:{MQTT_PORT}")
    else:
        print(f"Failed to connect, return code {rc}")

def generate_payload(sensor):
    # Generate realistic random data
    val = sensor["base_val"] + random.uniform(-sensor["variance"], sensor["variance"])
    
    # Inject an anomaly roughly every 20-30 seconds to trigger alerts (1/100 chance)
    if random.randint(1, 100) == 1:
        val = val * random.uniform(2.0, 3.0)
        print(f"!!! INJECTING ANOMALY FOR {sensor['id']} !!!")
        
    return {
        "sensor_id": sensor["id"],
        "value": round(val, 2),
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "building": sensor["building"],
        "type": sensor["type"]
    }

def main():
    client = mqtt.Client(client_id="sensor-simulator")
    client.on_connect = on_connect

    # Attempt to connect to MQTT broker
    connected = False
    while not connected:
        try:
            client.connect(MQTT_HOST, MQTT_PORT, 60)
            connected = True
        except Exception as e:
            print(f"MQTT Broker not reachable: {e}. Retrying in 5 seconds...")
            time.sleep(5)

    client.loop_start()

    print("Starting sensor simulation. Press Ctrl+C to stop.")
    
    try:
        while True:
            for sensor in SENSORS:
                topic = f"campus/{sensor['building'].lower()}/{sensor['type']}"
                payload = generate_payload(sensor)
                
                # Publish to topic
                client.publish(topic, json.dumps(payload))
                print(f"Published to {topic}: {payload}")
                
            time.sleep(3) # Wait before next round of simulation
            
    except KeyboardInterrupt:
        print("Stopping simulator...")
    finally:
        client.loop_stop()
        client.disconnect()

if __name__ == "__main__":
    main()
