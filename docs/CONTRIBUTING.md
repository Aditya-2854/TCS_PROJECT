# Contributing to Smart Campus Monitoring

We welcome contributions to the Smart Campus Monitoring Platform! As an enterprise-grade IoT platform, we maintain strict standards for code quality, architecture, and testing.

## Getting Started

1. **Clone the repository**:
   ```bash
   git clone https://github.com/organization/smart-campus.git
   cd smart-campus
   ```

2. **Run Local Environment**:
   We use Docker Compose for local development.
   ```bash
   cd docker
   docker compose up --build -d
   ```

## Development Workflow

1. Create a feature branch (`git checkout -b feature/your-feature-name`).
2. Make your changes following the **Architecture Guidelines** below.
3. Write Unit and Integration tests.
4. Run the CI pipeline locally using `make test`.
5. Push to your fork and submit a Pull Request.

## Architecture Guidelines

We adhere strictly to **Clean Architecture** principles and **SOLID** design across all microservices (Go, Python, Node.js).

- **Dependency Injection**: Use DI in all services. Hardcoded dependencies are not accepted.
- **Interfaces**: Define interfaces for Repositories and external clients to allow mocking in tests.
- **No Global State**: Avoid global variables, singletons, or shared mutable state.
- **Error Handling**: Use structured error handling. Return specific error types/codes rather than raw strings.

## Commit Message Convention

We follow conventional commits:
- `feat: [Service] Add new feature`
- `fix: [Service] Resolve bug`
- `docs: Update architecture diagrams`
- `test: Add unit tests for analytics`
- `chore: Update Helm charts`

## Testing Standards

All code MUST be covered by tests.
- **Unit Tests**: Minimum 80% coverage required.
- **Integration Tests**: Required for any new API endpoint or messaging consumer.
- **Load Tests**: If adding high-throughput paths (e.g., Ingestion), update `performance/load-test.js` (k6) and verify performance targets.

## Pull Request Review Process

1. Your PR must pass all GitHub Actions (Linting, Tests, Security Scans, Docker Build).
2. At least two core maintainers must review the architectural design.
3. Once approved, it will be squash-merged into `main`.
