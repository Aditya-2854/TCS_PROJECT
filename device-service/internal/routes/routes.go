package routes

import (
	"github.com/campus/device-service/internal/handlers"
	"github.com/campus/device-service/internal/middleware"
	"github.com/gin-gonic/gin"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin"
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

// SetupRouter initializes the Gin engine and registers routes
func SetupRouter(deviceHandler *handlers.DeviceHandler) *gin.Engine {
	r := gin.New()

	r.Use(middleware.RequestLogger())
	r.Use(middleware.ErrorRecovery())
	r.Use(middleware.SetupCors())
	r.Use(otelgin.Middleware("device-service"))

	// Swagger documentation
	r.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))

	// Prometheus Metrics endpoint
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))

	// Health endpoint (required by K8s)
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "UP"})
	})

	// API Routes
	api := r.Group("/devices")
	{
		api.POST("", deviceHandler.RegisterDevice)
		api.GET("", deviceHandler.GetAllDevices)
		api.GET("/:id", deviceHandler.GetDevice)
		api.PUT("/:id", deviceHandler.UpdateDevice)
		api.PUT("/:id/heartbeat", deviceHandler.HeartbeatDevice)
		api.DELETE("/:id", deviceHandler.DeleteDevice)
	}

	return r
}
