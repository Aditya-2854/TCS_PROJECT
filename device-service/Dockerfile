# Build stage
FROM golang:1.21-alpine AS builder

WORKDIR /app

# Install swaggo for generating swagger docs
RUN go install github.com/swaggo/swag/cmd/swag@latest

# Download dependencies
COPY go.mod ./
# Add go.sum if you have it locally, otherwise we can run go mod tidy
# COPY go.sum ./
RUN go mod tidy

COPY . .

# Generate swagger documentation
RUN swag init

# Build the application
RUN CGO_ENABLED=0 GOOS=linux go build -o device-service .

# Run stage
FROM alpine:3.18

WORKDIR /app

COPY --from=builder /app/device-service .
COPY .env .

EXPOSE 8080

CMD ["./device-service"]
