package services

import (
	"context"
	"errors"
	"time"

	"github.com/campus/device-service/internal/models"
	"github.com/campus/device-service/internal/repository"
)

var (
	ErrDeviceNotFound      = errors.New("device not found")
	ErrDeviceAlreadyExists = errors.New("device already exists")
)

// DeviceService defines the business logic interface for devices
type DeviceService interface {
	RegisterDevice(ctx context.Context, device *models.Device) error
	GetDevice(ctx context.Context, id string) (*models.Device, error)
	GetAllDevices(ctx context.Context) ([]*models.Device, error)
	UpdateDevice(ctx context.Context, device *models.Device) error
	DeleteDevice(ctx context.Context, id string) error
	HeartbeatDevice(ctx context.Context, id string) error
	UpdateOfflineStatus(ctx context.Context) error
}

type deviceService struct {
	repo repository.DeviceRepository
}

// NewDeviceService creates a new instance of DeviceService
func NewDeviceService(repo repository.DeviceRepository) DeviceService {
	return &deviceService{
		repo: repo,
	}
}

// RegisterDevice registers a new device after validation
func (s *deviceService) RegisterDevice(ctx context.Context, device *models.Device) error {
	exists, err := s.repo.Exists(ctx, device.ID)
	if err != nil {
		return err
	}
	if exists {
		return ErrDeviceAlreadyExists
	}
	return s.repo.Save(ctx, device)
}

// GetDevice retrieves a device by ID
func (s *deviceService) GetDevice(ctx context.Context, id string) (*models.Device, error) {
	device, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}
	if device == nil {
		return nil, ErrDeviceNotFound
	}
	return device, nil
}

// GetAllDevices retrieves all devices
func (s *deviceService) GetAllDevices(ctx context.Context) ([]*models.Device, error) {
	return s.repo.FindAll(ctx)
}

// UpdateDevice updates an existing device
func (s *deviceService) UpdateDevice(ctx context.Context, device *models.Device) error {
	exists, err := s.repo.Exists(ctx, device.ID)
	if err != nil {
		return err
	}
	if !exists {
		return ErrDeviceNotFound
	}
	return s.repo.Update(ctx, device)
}

// DeleteDevice deletes a device by ID
func (s *deviceService) DeleteDevice(ctx context.Context, id string) error {
	exists, err := s.repo.Exists(ctx, id)
	if err != nil {
		return err
	}
	if !exists {
		return ErrDeviceNotFound
	}
	return s.repo.Delete(ctx, id)
}

// HeartbeatDevice updates the last seen timestamp of a device
func (s *deviceService) HeartbeatDevice(ctx context.Context, id string) error {
	device, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return err
	}
	if device == nil {
		return ErrDeviceNotFound
	}
	
	device.LastSeen = time.Now().Format(time.RFC3339)
	device.Status = "online"
	
	return s.repo.Update(ctx, device)
}

// UpdateOfflineStatus checks all devices and marks them offline if they haven't been seen for 5 minutes
func (s *deviceService) UpdateOfflineStatus(ctx context.Context) error {
	devices, err := s.repo.FindAll(ctx)
	if err != nil {
		return err
	}

	for _, device := range devices {
		if device.Status == "offline" {
			continue
		}

		lastSeen, err := time.Parse(time.RFC3339, device.LastSeen)
		if err != nil {
			// If we can't parse last seen, assume it's offline to be safe or just skip
			continue
		}

		if time.Since(lastSeen) > 5*time.Minute {
			device.Status = "offline"
			_ = s.repo.Update(ctx, device)
		}
	}
	return nil
}
