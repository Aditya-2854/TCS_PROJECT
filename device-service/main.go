package main

import (
	"context"
	"fmt"
	"log"
	"time"

	"github.com/campus/device-service/internal/config"
	"github.com/campus/device-service/internal/handlers"
	"github.com/campus/device-service/internal/mqtt"
	"github.com/campus/device-service/internal/repository"
	"github.com/campus/device-service/internal/routes"
	"github.com/campus/device-service/internal/services"
	
	_ "github.com/campus/device-service/docs" // Swagger docs
	"github.com/redis/go-redis/v9"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracegrpc"
	"go.opentelemetry.io/otel/sdk/resource"
	sdktrace "go.opentelemetry.io/otel/sdk/trace"
	semconv "go.opentelemetry.io/otel/semconv/v1.17.0"
)

func initTracer() *sdktrace.TracerProvider {
	ctx := context.Background()
	exp, err := otlptracegrpc.New(ctx, otlptracegrpc.WithInsecure(), otlptracegrpc.WithEndpoint("jaeger:4317"))
	if err != nil {
		log.Printf("Failed to initialize OTLP exporter: %v", err)
		return nil
	}
	tp := sdktrace.NewTracerProvider(
		sdktrace.WithBatcher(exp),
		sdktrace.WithResource(resource.NewWithAttributes(
			semconv.SchemaURL,
			semconv.ServiceName("device-service"),
		)),
	)
	otel.SetTracerProvider(tp)
	return tp
}

// @title Smart Campus Device Service API
// @version 1.0
// @description REST API for managing IoT devices in the Smart Campus Monitoring Platform.
// @termsOfService http://swagger.io/terms/

// @contact.name API Support
// @contact.email support@smartcampus.com

// @license.name MIT
// @license.url https://opensource.org/licenses/MIT

// @host localhost:8080
// @BasePath /
func main() {
	// 1. Initialize OpenTelemetry
	tp := initTracer()
	if tp != nil {
		defer func() {
			if err := tp.Shutdown(context.Background()); err != nil {
				log.Printf("Error shutting down tracer provider: %v", err)
			}
		}()
	}

	// 2. Load configuration
	cfg := config.LoadConfig()

	// 2. Initialize Redis Client
	redisClient := redis.NewClient(&redis.Options{
		Addr:     fmt.Sprintf("%s:%s", cfg.RedisHost, cfg.RedisPort),
		Password: "", // no password set
		DB:       0,  // use default DB
	})

	// Test Redis connection
	if err := redisClient.Ping(context.Background()).Err(); err != nil {
		log.Fatalf("Failed to connect to Redis: %v", err)
	}
	log.Println("Successfully connected to Redis")

	// 3. Initialize MQTT Client
	mqttClient, err := mqtt.InitMQTTClient(cfg)
	if err != nil {
		log.Printf("Warning: Failed to connect to MQTT Broker: %v", err)
	} else {
		defer mqttClient.Disconnect(250)
	}

	// 4. Setup Dependency Injection
	repo := repository.NewRedisDeviceRepository(redisClient)
	service := services.NewDeviceService(repo)
	handler := handlers.NewDeviceHandler(service)

	// 5. Start Offline Detection Cron Job
	go func() {
		ticker := time.NewTicker(1 * time.Minute)
		for range ticker.C {
			if err := service.UpdateOfflineStatus(context.Background()); err != nil {
				log.Printf("Error updating offline status: %v", err)
			}
		}
	}()

	// 6. Setup Router
	router := routes.SetupRouter(handler)

	// 6. Start Server
	serverAddr := fmt.Sprintf(":%s", cfg.ServerPort)
	log.Printf("Server starting on port %s", cfg.ServerPort)
	if err := router.Run(serverAddr); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
