# School ERP System

A modern, microservices-based School Enterprise Resource Planning system built with Spring Boot 3 and Java 17.

## 🏗️ Architecture Overview

```
school-erp/
├── common/                     # Shared libraries
│   └── common-models/          # Domain models, DTOs, security utilities
├── gateway/                    # API Gateway (Spring Cloud Gateway)
├── services/                   # Microservices
│   ├── student-service/        # Student management
│   ├── fees-service/           # Fee collection & invoicing
│   ├── academic-year-service/  # Academic year & terms
│   ├── attendance-service/     # Attendance tracking
│   ├── communication-service/  # Notifications & messaging
│   ├── infrastructure-service/ # Rooms, assets, inventory
│   ├── library-service/        # Library management
│   ├── reports-service/        # Report generation
│   ├── timetable-service/      # Scheduling
│   └── transport-service/      # Bus routes & tracking
├── scripts/                    # Build & deploy automation
│   ├── build-push.sh           # Build & push Docker images
│   ├── release.sh              # One-command deploy pipeline
│   └── smoke-test-compose.sh   # Health verification
├── infra/                      # Infrastructure configs
│   └── helm/                   # Kubernetes Helm charts
└── pom.xml                     # Parent POM
```

## 🛠️ Tech Stack

| Category       | Technology                          |
|----------------|-------------------------------------|
| Language       | Java 21                             |
| Framework      | Spring Boot 3.2.x                   |
| Build Tool     | Maven (multi-module)                |
| Database       | PostgreSQL 16                       |
| Migrations     | Flyway                              |
| Messaging      | Redpanda (Kafka-compatible)         |
| Auth           | Cloud-IAM Keycloak (OAuth2/OIDC)    |
| API Docs       | OpenAPI 3.0 (Springdoc)             |
| Containers     | Docker, Jib, Docker Compose         |
| Registry       | GitHub Container Registry (ghcr.io) |
| Testing        | JUnit 5, Testcontainers, AssertJ    |

## 🚀 One-Command Bootstrap

### Prerequisites

- **Java 21+**: `java -version`
- **Maven 3.9+**: `mvn -v`
- **Docker & Docker Compose**: `docker --version && docker compose version`
- **Git**: `git --version`

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/your-org/school-erp.git
cd school-erp

# 2. Start infrastructure (Postgres, Keycloak, Kafka)
docker compose up -d

# 3. Build all modules
mvn clean install -DskipTests

# 4. Run a specific service
mvn -pl :student-service spring-boot:run
```

### Build Commands

```bash
# Build entire project
\.mvnw clean install

# Build specific module with dependencies
mvn -T 1C -pl :student-service -am package

# Skip tests during build
mvn clean install -DskipTests

# Run only unit tests
mvn test

# Run integration tests
mvn verify -P integration-test

# Build Docker images (via Jib)
mvn jib:dockerBuild -pl :student-service
```

## 📋 Developer Checklist

### Initial Setup

- [ ] Install Java 17 (recommend [Eclipse Temurin](https://adoptium.net/))
- [ ] Install Maven 3.9+
- [ ] Install Docker Desktop
- [ ] Configure IDE (IntelliJ IDEA recommended)
  - [ ] Install Lombok plugin
  - [ ] Enable annotation processing
  - [ ] Import code style settings
- [ ] Clone repository
- [ ] Run `mvn clean install` successfully
- [ ] Start Docker Compose infrastructure
- [ ] Verify service starts: `mvn -pl :student-service spring-boot:run`

### Before Committing

- [ ] Code compiles: `mvn compile`
- [ ] Tests pass: `mvn test`
- [ ] No checkstyle violations (when enabled)
- [ ] OpenAPI spec is up-to-date
- [ ] Flyway migrations are sequential and non-destructive
- [ ] No secrets committed (check `.gitignore`)

### Creating a New Service

1. Create module directory: `services/<service-name>/`
2. Copy `student-service/pom.xml` as template
3. Update `artifactId`, `name`, `description`
4. Add module to parent `pom.xml`
5. Create package structure:
   ```
   src/main/java/com/schoolerp/<service>/
   ├── <Service>Application.java
   ├── config/
   ├── controller/
   ├── service/
   ├── repository/
   ├── entity/
   ├── dto/
   ├── mapper/
   └── event/
   ```
6. Add `application.yml` configuration
7. Add Flyway migrations in `src/main/resources/db/migration/`
8. Create Dockerfile (or use Jib)

## 🔧 Configuration

### Keycloak Authentication Setup

The system uses Keycloak for OAuth2/OIDC authentication. Follow these steps to configure:

#### 1. Start Keycloak

```bash
docker compose -f infra/keycloak/docker-compose.yml up -d
```

Access admin console at http://localhost:8080 (admin/admin)

#### 2. Create a Test User with TEACHER Role

```bash
# Access Keycloak container
docker exec -it keycloak /opt/keycloak/bin/kcadm.sh config credentials \
  --server http://localhost:8080 \
  --realm master \
  --user admin \
  --password admin

# Create user
docker exec -it keycloak /opt/keycloak/bin/kcadm.sh create users \
  -r school-erp \
  -s username=teacher1 \
  -s email=teacher1@school.com \
  -s enabled=true \
  -s credentials='[{"type":"password","value":"teacher123","temporary":false}]'

# Assign TEACHER role
docker exec -it keycloak /opt/keycloak/bin/kcadm.sh add-roles \
  -r school-erp \
  --uusername teacher1 \
  --rolename TEACHER
```

#### 3. Get JWT Token

```bash
# Get access token using password grant (for testing)
curl -X POST http://localhost:8080/realms/school-erp/protocol/openid-connect/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=gateway" \
  -d "client_secret=YOUR_CLIENT_SECRET" \
  -d "grant_type=password" \
  -d "username=teacher1" \
  -d "password=teacher123" \
  | jq -r '.access_token'

# Store token in variable
TOKEN=$(curl -s -X POST http://localhost:8080/realms/school-erp/protocol/openid-connect/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=gateway" \
  -d "client_secret=YOUR_CLIENT_SECRET" \
  -d "grant_type=password" \
  -d "username=teacher1" \
  -d "password=teacher123" \
  | jq -r '.access_token')
```

#### 4. Make Authenticated Requests

```bash
# Create student (requires TEACHER or ADMIN role)
curl -X POST http://localhost:8081/api/v1/students \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Tenant-ID: school_abc" \
  -d '{"admissionNo":"ADM001","firstName":"John","lastName":"Doe","className":"Grade 5","section":"A"}'

# Get student (requires any authenticated user)
curl http://localhost:8081/api/v1/students \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Tenant-ID: school_abc"
```

#### Security Roles

| Role | Permissions |
|------|-------------|
| STUDENT | Read access to own data |
| PARENT | Read access to linked student data |
| TEACHER | Read/Write access to student data |
| ADMIN | Full access to all operations |
| SUPER_ADMIN | System administration |

### Environment Variables

| Variable              | Description                | Default               |
|-----------------------|----------------------------|-----------------------|
| `SPRING_PROFILES_ACTIVE` | Active Spring profile   | `local`               |
| `DATABASE_URL`        | PostgreSQL connection URL  | `localhost:5432`      |
| `DATABASE_USERNAME`   | Database username          | `postgres`            |
| `DATABASE_PASSWORD`   | Database password          | `postgres`            |
| `KAFKA_BOOTSTRAP_SERVERS` | Kafka broker addresses | `localhost:9092`      |
| `KEYCLOAK_URL`        | Keycloak server URL        | `http://localhost:8180` |
| `KEYCLOAK_REALM`      | Keycloak realm name        | `school-erp`          |

### Profiles

- **local**: Local development with Docker Compose infrastructure
- **docker**: Running inside Docker container
- **test**: Testing configuration
- **prod**: Production settings (externalized config)

## 📖 API Documentation

When a service is running, access OpenAPI documentation:

- **Swagger UI**: `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON**: `http://localhost:8080/v3/api-docs`
- **OpenAPI YAML**: `http://localhost:8080/v3/api-docs.yaml`

### Generate OpenAPI specs for all services

```bash
./scripts/generate-openapi.sh
```

This script exports each service spec to `docs/openapi/<service>.json` directly from `/v3/api-docs`, so newly added controller endpoints are automatically reflected in the generated files without manual edits to the spec.

## 🧪 Testing

```bash
# Unit tests only
mvn test

# Integration tests with Testcontainers
mvn verify -P integration-test

# Single test class
mvn test -Dtest=StudentServiceTest

# Coverage report (when configured)
mvn verify jacoco:report
```

## 📁 Module Structure

### common-models

Shared across all services:
- Domain entities (base classes)
- DTOs (request/response)
- Event definitions
- Validation constraints
- Common utilities

### student-service

Student management microservice:
- CRUD operations for students
- Enrollment management
- Student search and filtering
- Event publishing (student created, updated, etc.)

## 🐳 Docker Commands

```bash
# Start all infrastructure
docker compose up -d

# View logs
docker compose logs -f

# Stop all containers
docker compose down

# Reset volumes (clean database)
docker compose down -v
```

## � Build & Deploy Automation

### Build & Push Docker Images

Images are built with [Google Jib](https://github.com/GoogleContainerTools/jib) (no Docker daemon required) and pushed to GitHub Container Registry.

```bash
# Build only changed services (smart detection)
./scripts/build-push.sh

# Build all services
./scripts/build-push.sh --all

# Build specific services
./scripts/build-push.sh -s gateway,student-service,fees-service

# Build with specific tag
./scripts/build-push.sh --all -t v1.2.3

# Dry run (preview what would be built)
./scripts/build-push.sh --dry-run
```

### One-Command Release

Build, push, and deploy in a single command:

```bash
# Build changed services and deploy
./scripts/release.sh

# Build all and deploy
./scripts/release.sh --all

# Deploy existing images only (no build)
./scripts/release.sh --skip-build

# Build only (no deploy)
./scripts/release.sh --skip-deploy
```

### Smoke Tests

Verify deployment health:

```bash
# Run health checks on all services
./scripts/smoke-test-compose.sh

# Verbose output
./scripts/smoke-test-compose.sh -v
```

### Manual Deployment

```bash
# 1. Build images
./scripts/build-push.sh --all -t $(git rev-parse --short HEAD)

# 2. Update deploy config
cd ~/deploy
sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$(git rev-parse --short HEAD)/" .env

# 3. Deploy
./deploy.sh
```

### Image Registry

| Registry | ghcr.io/lordtezaswiraj |
|----------|------------------------|
| Base Image | eclipse-temurin:21-jre-alpine |
| Tag Format | `{git-short-sha}` or `dev-latest` |

## �📝 Contributing

1. Create feature branch: `git checkout -b feature/TICKET-123-description`
2. Make changes following code style
3. Write/update tests
4. Run full build: `mvn clean verify`
5. Commit with conventional commits: `feat(student): add enrollment endpoint`
6. Open Pull Request

## 📄 License

Copyright © 2024 School ERP. All rights reserved.
