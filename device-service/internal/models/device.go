package models

// Device represents an IoT sensor device
type Device struct {
	ID               string                 `json:"id" binding:"required"`
	Name             string                 `json:"name"`
	Type             string                 `json:"type" binding:"required"`
	Building         string                 `json:"building" binding:"required"`
	Floor            string                 `json:"floor" binding:"required"`
	Description      string                 `json:"description"`
	Status           string                 `json:"status"` // online, offline, maintenance
	InstallationDate string                 `json:"installation_date"`
	LastSeen         string                 `json:"last_seen"`
	Metadata         map[string]interface{} `json:"metadata,omitempty"`
}

// APIResponse represents the standard API response format
type APIResponse struct {
	Status  string      `json:"status"`
	Message string      `json:"message,omitempty"`
	Data    interface{} `json:"data,omitempty"`
}

// APIError represents the standard error response format
type APIError struct {
	Status    string `json:"status"`
	Error     string `json:"error"`
	Timestamp string `json:"timestamp"`
}
