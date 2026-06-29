package handlers

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/campus/device-service/internal/models"
	"github.com/campus/device-service/internal/services"
	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
)

// MockService is a mock implementation of DeviceService
type MockService struct {
	mock.Mock
}

func (m *MockService) RegisterDevice(ctx context.Context, device *models.Device) error {
	args := m.Called(ctx, device)
	return args.Error(0)
}

func (m *MockService) GetDevice(ctx context.Context, id string) (*models.Device, error) {
	args := m.Called(ctx, id)
	if args.Get(0) != nil {
		return args.Get(0).(*models.Device), args.Error(1)
	}
	return nil, args.Error(1)
}

func (m *MockService) GetAllDevices(ctx context.Context) ([]*models.Device, error) {
	args := m.Called(ctx)
	if args.Get(0) != nil {
		return args.Get(0).([]*models.Device), args.Error(1)
	}
	return nil, args.Error(1)
}

func (m *MockService) UpdateDevice(ctx context.Context, device *models.Device) error {
	args := m.Called(ctx, device)
	return args.Error(0)
}

func (m *MockService) DeleteDevice(ctx context.Context, id string) error {
	args := m.Called(ctx, id)
	return args.Error(0)
}

func TestRegisterDevice(t *testing.T) {
	gin.SetMode(gin.TestMode)

	mockService := new(MockService)
	handler := NewDeviceHandler(mockService)
	router := gin.Default()
	router.POST("/devices", handler.RegisterDevice)

	device := &models.Device{
		ID:       "sensor-1",
		Name:     "Test",
		Type:     "temp",
		Building: "A",
		Floor:    1,
	}

	t.Run("Success", func(t *testing.T) {
		mockService.On("RegisterDevice", mock.Anything, device).Return(nil).Once()

		jsonValue, _ := json.Marshal(device)
		req, _ := http.NewRequest("POST", "/devices", bytes.NewBuffer(jsonValue))
		w := httptest.NewRecorder()

		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusCreated, w.Code)
		mockService.AssertExpectations(t)
	})

	t.Run("Conflict", func(t *testing.T) {
		mockService.On("RegisterDevice", mock.Anything, device).Return(services.ErrDeviceAlreadyExists).Once()

		jsonValue, _ := json.Marshal(device)
		req, _ := http.NewRequest("POST", "/devices", bytes.NewBuffer(jsonValue))
		w := httptest.NewRecorder()

		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusConflict, w.Code)
		mockService.AssertExpectations(t)
	})
}
