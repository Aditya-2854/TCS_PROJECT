package services

import (
	"context"
	"testing"

	"github.com/campus/device-service/internal/models"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
)

// MockRepository is a mock implementation of DeviceRepository
type MockRepository struct {
	mock.Mock
}

func (m *MockRepository) Save(ctx context.Context, device *models.Device) error {
	args := m.Called(ctx, device)
	return args.Error(0)
}

func (m *MockRepository) FindByID(ctx context.Context, id string) (*models.Device, error) {
	args := m.Called(ctx, id)
	if args.Get(0) != nil {
		return args.Get(0).(*models.Device), args.Error(1)
	}
	return nil, args.Error(1)
}

func (m *MockRepository) FindAll(ctx context.Context) ([]*models.Device, error) {
	args := m.Called(ctx)
	if args.Get(0) != nil {
		return args.Get(0).([]*models.Device), args.Error(1)
	}
	return nil, args.Error(1)
}

func (m *MockRepository) Update(ctx context.Context, device *models.Device) error {
	args := m.Called(ctx, device)
	return args.Error(0)
}

func (m *MockRepository) Delete(ctx context.Context, id string) error {
	args := m.Called(ctx, id)
	return args.Error(0)
}

func (m *MockRepository) Exists(ctx context.Context, id string) (bool, error) {
	args := m.Called(ctx, id)
	return args.Bool(0), args.Error(1)
}

func TestRegisterDevice(t *testing.T) {
	mockRepo := new(MockRepository)
	service := NewDeviceService(mockRepo)
	device := &models.Device{ID: "sensor-1", Name: "Test"}

	t.Run("Success", func(t *testing.T) {
		mockRepo.On("Exists", mock.Anything, device.ID).Return(false, nil).Once()
		mockRepo.On("Save", mock.Anything, device).Return(nil).Once()

		err := service.RegisterDevice(context.Background(), device)
		assert.NoError(t, err)
		mockRepo.AssertExpectations(t)
	})

	t.Run("AlreadyExists", func(t *testing.T) {
		mockRepo.On("Exists", mock.Anything, device.ID).Return(true, nil).Once()

		err := service.RegisterDevice(context.Background(), device)
		assert.Error(t, err)
		assert.Equal(t, ErrDeviceAlreadyExists, err)
		mockRepo.AssertExpectations(t)
	})
}
