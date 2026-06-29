package repository

import (
	"context"
	"encoding/json"
	"fmt"

	"github.com/campus/device-service/internal/models"
	"github.com/redis/go-redis/v9"
)

// DeviceRepository defines the interface for device storage
type DeviceRepository interface {
	Save(ctx context.Context, device *models.Device) error
	FindByID(ctx context.Context, id string) (*models.Device, error)
	FindAll(ctx context.Context) ([]*models.Device, error)
	Update(ctx context.Context, device *models.Device) error
	Delete(ctx context.Context, id string) error
	Exists(ctx context.Context, id string) (bool, error)
}

type redisDeviceRepository struct {
	client *redis.Client
}

// NewRedisDeviceRepository creates a new instance of DeviceRepository
func NewRedisDeviceRepository(client *redis.Client) DeviceRepository {
	return &redisDeviceRepository{
		client: client,
	}
}

func getDeviceKey(id string) string {
	return fmt.Sprintf("device:%s", id)
}

// Save stores a new device in Redis
func (r *redisDeviceRepository) Save(ctx context.Context, device *models.Device) error {
	data, err := json.Marshal(device)
	if err != nil {
		return err
	}
	return r.client.Set(ctx, getDeviceKey(device.ID), data, 0).Err()
}

// FindByID retrieves a device by its ID
func (r *redisDeviceRepository) FindByID(ctx context.Context, id string) (*models.Device, error) {
	data, err := r.client.Get(ctx, getDeviceKey(id)).Result()
	if err == redis.Nil {
		return nil, nil // Not found
	} else if err != nil {
		return nil, err
	}

	var device models.Device
	err = json.Unmarshal([]byte(data), &device)
	if err != nil {
		return nil, err
	}

	return &device, nil
}

// FindAll retrieves all devices from Redis
func (r *redisDeviceRepository) FindAll(ctx context.Context) ([]*models.Device, error) {
	var devices []*models.Device

	var cursor uint64
	for {
		var keys []string
		var err error
		keys, cursor, err = r.client.Scan(ctx, cursor, "device:*", 10000).Result()
		if err != nil {
			return nil, err
		}

		for _, key := range keys {
			data, err := r.client.Get(ctx, key).Result()
			if err != nil {
				continue
			}
			var device models.Device
			if err := json.Unmarshal([]byte(data), &device); err == nil {
				devices = append(devices, &device)
			}
		}

		if cursor == 0 {
			break
		}
	}

	return devices, nil
}

// Update modifies an existing device
func (r *redisDeviceRepository) Update(ctx context.Context, device *models.Device) error {
	return r.Save(ctx, device)
}

// Delete removes a device from Redis
func (r *redisDeviceRepository) Delete(ctx context.Context, id string) error {
	return r.client.Del(ctx, getDeviceKey(id)).Err()
}

// Exists checks if a device with the given ID already exists
func (r *redisDeviceRepository) Exists(ctx context.Context, id string) (bool, error) {
	count, err := r.client.Exists(ctx, getDeviceKey(id)).Result()
	if err != nil {
		return false, err
	}
	return count > 0, nil
}
