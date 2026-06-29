package mqtt

import (
	"fmt"
	"log"

	"github.com/campus/device-service/internal/config"
	mqtt "github.com/eclipse/paho.mqtt.golang"
)

// InitMQTTClient initializes and returns an MQTT client connected to the broker
func InitMQTTClient(cfg *config.AppConfig) (mqtt.Client, error) {
	brokerURI := fmt.Sprintf("tcp://%s:%s", cfg.MQTTHost, cfg.MQTTPort)
	
	opts := mqtt.NewClientOptions().
		AddBroker(brokerURI).
		SetClientID("device-service-client").
		SetCleanSession(true)

	opts.OnConnect = func(c mqtt.Client) {
		log.Printf("Successfully connected to MQTT broker at %s", brokerURI)
	}
	opts.OnConnectionLost = func(c mqtt.Client, err error) {
		log.Printf("Lost connection to MQTT broker: %v", err)
	}

	client := mqtt.NewClient(opts)
	token := client.Connect()
	
	if token.Wait() && token.Error() != nil {
		return nil, token.Error()
	}

	return client, nil
}
