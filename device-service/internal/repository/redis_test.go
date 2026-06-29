package repository

import (
	"context"
	"testing"
	"time"

	"github.com/campus/device-service/internal/models"
	"github.com/redis/go-redis/v9"
	"github.com/stretchr/testify/assert"
)

// Integration test for Redis Repository (Requires Redis to be running locally on 6379, typically skipped in CI if not available)
func TestRedisDeviceRepository(t *testing.T) {
	if testing.Short() {
		t.Skip("Skipping integration test in short mode")
	}

	client := redis.NewClient(&redis.Options{
		Addr: "localhost:6379",
	})
	
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	
	if err := client.Ping(ctx).Err(); err != nil {
		t.Skip("Redis is not running, skipping test")
	}

	repo := NewRedisDeviceRepository(client)

	device := &models.Device{
		ID:       "test-sensor-1",
		Name:     "Test Sensor",
		Type:     "temperature",
		Building: "Library",
		Floor:    1,
	}

	// Clean up before and after
	_ = repo.Delete(ctx, device.ID)
	defer repo.Delete(ctx, device.ID)

	t.Run("Save and FindByID", func(t *testing.T) {
		err := repo.Save(ctx, device)
		assert.NoError(t, err)

		found, err := repo.FindByID(ctx, device.ID)
		assert.NoError(t, err)
		assert.NotNil(t, found)
		assert.Equal(t, device.Name, found.Name)
	})

	t.Run("Exists", func(t *testing.T) {
		exists, err := repo.Exists(ctx, device.ID)
		assert.NoError(t, err)
		assert.True(t, exists)
	})

	t.Run("Update", func(t *testing.T) {
		device.Floor = 2
		err := repo.Update(ctx, device)
		assert.NoError(t, err)

		found, _ := repo.FindByID(ctx, device.ID)
		assert.Equal(t, 2, found.Floor)
	})

	t.Run("Delete", func(t *testing.T) {
		err := repo.Delete(ctx, device.ID)
		assert.NoError(t, err)

		exists, _ := repo.Exists(ctx, device.ID)
		assert.False(t, exists)
	})
}
