package handlers

import (
	"net/http"
	"time"

	"github.com/campus/device-service/internal/models"
	"github.com/campus/device-service/internal/services"
	"github.com/gin-gonic/gin"
)

type DeviceHandler struct {
	service services.DeviceService
}

// NewDeviceHandler creates a new instance of DeviceHandler
func NewDeviceHandler(service services.DeviceService) *DeviceHandler {
	return &DeviceHandler{
		service: service,
	}
}

func sendError(c *gin.Context, status int, errMessage string) {
	c.JSON(status, models.APIError{
		Status:    "error",
		Error:     errMessage,
		Timestamp: time.Now().Format(time.RFC3339),
	})
}

// RegisterDevice handles POST /devices
// @Summary Register a new device
// @Description Adds a new device to the system
// @Tags devices
// @Accept json
// @Produce json
// @Param device body models.Device true "Device object"
// @Success 201 {object} models.APIResponse
// @Failure 400 {object} models.APIError
// @Failure 409 {object} models.APIError
// @Failure 500 {object} models.APIError
// @Router /devices [post]
func (h *DeviceHandler) RegisterDevice(c *gin.Context) {
	var device models.Device
	if err := c.ShouldBindJSON(&device); err != nil {
		sendError(c, http.StatusBadRequest, "Invalid request payload")
		return
	}

	err := h.service.RegisterDevice(c.Request.Context(), &device)
	if err != nil {
		if err == services.ErrDeviceAlreadyExists {
			sendError(c, http.StatusConflict, err.Error())
			return
		}
		sendError(c, http.StatusInternalServerError, "Failed to register device")
		return
	}

	c.JSON(http.StatusCreated, models.APIResponse{
		Status:  "success",
		Message: "Device registered successfully",
		Data:    device,
	})
}

// GetAllDevices handles GET /devices
// @Summary Get all devices
// @Description Retrieves all registered devices
// @Tags devices
// @Produce json
// @Success 200 {object} models.APIResponse
// @Failure 500 {object} models.APIError
// @Router /devices [get]
func (h *DeviceHandler) GetAllDevices(c *gin.Context) {
	devices, err := h.service.GetAllDevices(c.Request.Context())
	if err != nil {
		sendError(c, http.StatusInternalServerError, "Failed to retrieve devices")
		return
	}

	if devices == nil {
		devices = []*models.Device{}
	}

	c.JSON(http.StatusOK, models.APIResponse{
		Status: "success",
		Data:   devices,
	})
}

// GetDevice handles GET /devices/:id
// @Summary Get a single device
// @Description Retrieves a device by its ID
// @Tags devices
// @Produce json
// @Param id path string true "Device ID"
// @Success 200 {object} models.APIResponse
// @Failure 404 {object} models.APIError
// @Failure 500 {object} models.APIError
// @Router /devices/{id} [get]
func (h *DeviceHandler) GetDevice(c *gin.Context) {
	id := c.Param("id")

	device, err := h.service.GetDevice(c.Request.Context(), id)
	if err != nil {
		if err == services.ErrDeviceNotFound {
			sendError(c, http.StatusNotFound, err.Error())
			return
		}
		sendError(c, http.StatusInternalServerError, "Failed to retrieve device")
		return
	}

	c.JSON(http.StatusOK, models.APIResponse{
		Status: "success",
		Data:   device,
	})
}

// UpdateDevice handles PUT /devices/:id
// @Summary Update a device
// @Description Updates metadata for an existing device
// @Tags devices
// @Accept json
// @Produce json
// @Param id path string true "Device ID"
// @Param device body models.Device true "Device object"
// @Success 200 {object} models.APIResponse
// @Failure 400 {object} models.APIError
// @Failure 404 {object} models.APIError
// @Failure 500 {object} models.APIError
// @Router /devices/{id} [put]
func (h *DeviceHandler) UpdateDevice(c *gin.Context) {
	id := c.Param("id")

	var device models.Device
	if err := c.ShouldBindJSON(&device); err != nil {
		sendError(c, http.StatusBadRequest, "Invalid request payload")
		return
	}

	if device.ID != id {
		sendError(c, http.StatusBadRequest, "ID in URL and payload mismatch")
		return
	}

	err := h.service.UpdateDevice(c.Request.Context(), &device)
	if err != nil {
		if err == services.ErrDeviceNotFound {
			sendError(c, http.StatusNotFound, err.Error())
			return
		}
		sendError(c, http.StatusInternalServerError, "Failed to update device")
		return
	}

	c.JSON(http.StatusOK, models.APIResponse{
		Status:  "success",
		Message: "Device updated successfully",
		Data:    device,
	})
}

// DeleteDevice handles DELETE /devices/:id
// @Summary Delete a device
// @Description Deletes an existing device by ID
// @Tags devices
// @Produce json
// @Param id path string true "Device ID"
// @Success 200 {object} models.APIResponse
// @Failure 404 {object} models.APIError
// @Failure 500 {object} models.APIError
// @Router /devices/{id} [delete]
func (h *DeviceHandler) DeleteDevice(c *gin.Context) {
	id := c.Param("id")

	err := h.service.DeleteDevice(c.Request.Context(), id)
	if err != nil {
		if err == services.ErrDeviceNotFound {
			sendError(c, http.StatusNotFound, err.Error())
			return
		}
		sendError(c, http.StatusInternalServerError, "Failed to delete device")
		return
	}

	c.JSON(http.StatusOK, models.APIResponse{
		Status:  "success",
		Message: "Device deleted successfully",
	})
}

// HeartbeatDevice handles PUT /devices/:id/heartbeat
// @Summary Heartbeat a device
// @Description Updates the last seen timestamp of an existing device
// @Tags devices
// @Produce json
// @Param id path string true "Device ID"
// @Success 200 {object} models.APIResponse
// @Failure 404 {object} models.APIError
// @Failure 500 {object} models.APIError
// @Router /devices/{id}/heartbeat [put]
func (h *DeviceHandler) HeartbeatDevice(c *gin.Context) {
	id := c.Param("id")

	err := h.service.HeartbeatDevice(c.Request.Context(), id)
	if err != nil {
		if err == services.ErrDeviceNotFound {
			sendError(c, http.StatusNotFound, err.Error())
			return
		}
		sendError(c, http.StatusInternalServerError, "Failed to update device heartbeat")
		return
	}

	c.JSON(http.StatusOK, models.APIResponse{
		Status:  "success",
		Message: "Device heartbeat updated successfully",
	})
}
