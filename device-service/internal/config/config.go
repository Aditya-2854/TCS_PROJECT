package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

// AppConfig holds the configuration values
type AppConfig struct {
	RedisHost  string
	RedisPort  string
	MQTTHost   string
	MQTTPort   string
	ServerPort string
}

// LoadConfig loads the configuration from .env file or environment variables
func LoadConfig() *AppConfig {
	err := godotenv.Load()
	if err != nil {
		log.Println("No .env file found, relying on environment variables")
	}

	return &AppConfig{
		RedisHost:  getEnv("REDIS_HOST", "localhost"),
		RedisPort:  getEnv("REDIS_PORT", "6379"),
		MQTTHost:   getEnv("MQTT_HOST", "localhost"),
		MQTTPort:   getEnv("MQTT_PORT", "1883"),
		ServerPort: getEnv("SERVER_PORT", "8080"),
	}
}

// getEnv retrieves an environment variable or returns a default value
func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return fallback
}
