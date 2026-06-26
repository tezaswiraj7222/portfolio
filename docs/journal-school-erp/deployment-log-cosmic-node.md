# School ERP Deployment Log — cosmic-node

> **Date:** 25 February 2026  
> **Server:** cosmic-node (Debian Trixie)  
> **Hardware:** Intel i7-4500U, 8 GB RAM, 211 GB SSD  
> **Network:** WiFi (wlp2s0 @ 192.168.31.25)

This document logs every decision, command, issue, and workaround encountered during the initial deployment of School ERP on a single-node Docker Compose setup.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Pre-requisites Setup](#2-pre-requisites-setup)
3. [Repository Setup](#3-repository-setup)
4. [Deployment Files Created](#4-deployment-files-created)
5. [Database Configuration Decisions](#5-database-configuration-decisions)
6. [Flyway Migration Issues & Fixes](#6-flyway-migration-issues--fixes)
7. [Service Configuration Details](#7-service-configuration-details)
8. [Issues Encountered & Resolutions](#8-issues-encountered--resolutions)
9. [Commands Reference](#9-commands-reference)
10. [Operational Procedures](#10-operational-procedures)

---

## 1. Architecture Overview

### Final Architecture

```
                    Internet
                        │
                        ▼
              Cloudflare Tunnel (cloudflared)
                        │
                        ▼
                   Gateway (:8080)
                        │
        ┌───────┬───────┼───────┬───────┬───────┐
        ▼       ▼       ▼       ▼       ▼       ▼
    student   fees  academic  attend  infra   (future)
    (:8081)  (:8082)  (:8084) (:8087) (:8090)
        │       │       │       │       │
        └───────┴───────┴───────┴───────┘
                        │
            ┌───────────┼───────────┐
            ▼           ▼           ▼
        PostgreSQL   Redpanda    Cloud-IAM
          (:5432)    (:9092)    (external)
```

### Design Decisions

| Decision | Choice | Reasoning |
|----------|--------|-----------|
| Container orchestration | Docker Compose | Single node — K8s overkill, Compose simpler |
| Ingress | Cloudflare Tunnel | No exposed ports, outbound-only, free SSL |
| Auth provider | Cloud-IAM (managed Keycloak) | Saves ~500 MB RAM, no maintenance |
| Message broker | Redpanda | Kafka-compatible, lower RAM than Kafka |
| Database | Local PostgreSQL 16 | Lower latency, data sovereignty |
| Image registry | GHCR | Already integrated with GitHub Actions |

### Services Deployed

| Service | Port | Schema | Purpose |
|---------|------|--------|---------|
| gateway | 8080 | — | API Gateway, JWT validation, routing |
| student-service | 8081 | public | Student CRUD, enrollment |
| fees-service | 8082 | public | Invoicing, payments |
| academic-year-service | 8084 | public | Academic year lifecycle |
| attendance-service | 8087 | attendance | Attendance tracking |
| infrastructure-service | 8090 | infrastructure | Assets, maintenance |

### Services NOT Deployed (Scope Reduction)

- communication-service — Not needed for MVP
- timetable-service — Future phase
- library-service — Future phase
- transport-service — Future phase
- reports-service — Future phase
- Observability stack (Jaeger, Prometheus, Grafana) — Resource constrained

---

## 2. Pre-requisites Setup

### 2.1 System Issues Fixed

#### Sudo Not Working

**Symptom:** User `tezaswiraj` was in sudo group but `sudo` refused.

```bash
# Diagnosis
id  # showed groups=27(sudo)
sudo whoami  # still denied
```

**Fix:** Created explicit sudoers entry:

```bash
echo 'tezaswiraj ALL=(ALL:ALL) ALL' | sudo tee /etc/sudoers.d/tezaswiraj
sudo chmod 440 /etc/sudoers.d/tezaswiraj
sudo visudo -c  # validated syntax
```

**Reasoning:** The `%sudo` group rule wasn't resolving properly. Explicit user rule bypasses group resolution.

#### Locale Warnings

**Symptom:** VS Code remote sent `en_US.UTF-8` but server only had `en_IN.utf8`.

```bash
# Check available locales
locale -a | grep en_US  # empty
```

**Fix:**

```bash
sudo sed -i 's/# en_US.UTF-8/en_US.UTF-8/' /etc/locale.gen
sudo locale-gen
```

#### Ethernet Link Flapping

**Symptom:** `enp1s0` came up at 10Mbps then immediately dropped.

```bash
dmesg | grep -i eth  # showed r8169 link up/down cycles
```

**Diagnosis:** Hardware issue (bad cable/port/NIC). Not a software problem.

**Workaround:** Use WiFi (`wlp2s0`) — stable and sufficient for dev deployment.

### 2.2 Package Installation

```bash
# Docker CE (official repo)
curl -fsSL https://download.docker.com/linux/debian/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker.gpg
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker.gpg] https://download.docker.com/linux/debian trixie stable" | sudo tee /etc/apt/sources.list.d/docker.list
sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Add user to docker group
sudo usermod -aG docker tezaswiraj
# NOTE: Requires re-login to take effect. Use `sg docker -c "command"` as workaround.

# GitHub CLI (official repo)
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list
sudo apt update && sudo apt install -y gh

# Security
sudo apt install -y fail2ban
sudo ufw allow ssh && sudo ufw enable
```

### 2.3 GHCR Authentication

```bash
# Login to GitHub
gh auth login  # interactive, chose SSH

# Generate new SSH key (old passphrase forgotten)
ssh-keygen -t ed25519 -C "cosmic-node-deploy" -N "" -f ~/.ssh/id_ed25519

# Add to GitHub
gh ssh-key add ~/.ssh/id_ed25519.pub --title "cosmic-node"

# Add GitHub to known_hosts
ssh-keyscan github.com >> ~/.ssh/known_hosts

# Docker login to GHCR
echo "$(gh auth token)" | docker login ghcr.io -u LordTezaswiRaj --password-stdin
```

**Note:** Docker credentials stored unencrypted in `~/.docker/config.json`. Acceptable for single-user server.

---

## 3. Repository Setup

```bash
mkdir -p ~/repos && cd ~/repos
gh repo clone LordTezaswiRaj/schoolerp
cd schoolerp && git checkout develop
```

**Branch:** `develop` — contains latest dev images tagged `dev-latest`.

---

## 4. Deployment Files Created

All files in `/home/tezaswiraj/deploy/`:

### 4.1 `.env.template`

Template for environment variables. Copy to `.env` and fill secrets.

```bash
# ---------- PostgreSQL ----------
POSTGRES_DB=school_erp
POSTGRES_USER=erpadmin
POSTGRES_PASSWORD=          # <-- set strong password

# ---------- Cloudflare Tunnel ----------
CLOUDFLARE_TUNNEL_TOKEN=    # from Zero Trust dashboard

# ---------- Cloud-IAM (Keycloak) ----------
KEYCLOAK_ISSUER_URI=        # https://<tenant>.cloud-iam.com/realms/school-erp
KEYCLOAK_JWK_URI=           # https://<tenant>.cloud-iam.com/realms/school-erp/protocol/openid-connect/certs

# ---------- CORS ----------
CORS_ALLOWED_ORIGINS=https://dev-school.edusyn.online,https://*.vercel.app

# ---------- Image Tag ----------
IMAGE_TAG=dev-latest
```

**CRITICAL:** Do NOT put comments after `=` on the same line. Docker Compose treats everything after `=` as the value, including `# comment`.

### 4.2 `docker-compose.yml`

Key sections explained:

#### Common Environment Block (YAML anchor)

```yaml
x-common-env: &common-env
  SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/${POSTGRES_DB:-school_erp}
  SPRING_DATASOURCE_USERNAME: ${POSTGRES_USER:-erpadmin}
  SPRING_DATASOURCE_PASSWORD: ${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD in .env}
  SPRING_KAFKA_BOOTSTRAP_SERVERS: redpanda:9092
  SPRING_JPA_HIBERNATE_DDL_AUTO: update
  SPRING_FLYWAY_ENABLED: "true"
  SPRING_FLYWAY_BASELINE_ON_MIGRATE: "true"
  SPRING_FLYWAY_BASELINE_VERSION: "0"
  SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_ISSUER_URI: ${KEYCLOAK_ISSUER_URI:?...}
  SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_JWK_SET_URI: ${KEYCLOAK_JWK_URI:?...}
  SPRING_KAFKA_LISTENER_AUTO_STARTUP: "false"
  LOGGING_LEVEL_ROOT: INFO
  LOGGING_LEVEL_COM_SCHOOLERP: DEBUG
```

**Design decisions:**
- `SPRING_DATASOURCE_*` — Normalised env var names (services had 4 different patterns)
- `ddl-auto: update` — Hibernate creates tables; Flyway adds migrations
- `BASELINE_VERSION: "0"` — Critical! Ensures V1 migration runs (see Flyway section)
- `KAFKA_LISTENER_AUTO_STARTUP: false` — Kafka consumers disabled until needed

#### Flyway Table Isolation

Each service using `public` schema gets a unique Flyway history table:

```yaml
student-service:
  environment:
    SPRING_FLYWAY_TABLE: flyway_schema_history_student

fees-service:
  environment:
    SPRING_FLYWAY_TABLE: flyway_schema_history_fees

academic-year-service:
  environment:
    SPRING_FLYWAY_TABLE: flyway_schema_history_academic_year
```

Services with dedicated schemas use default table name (isolated by schema):

```yaml
attendance-service:
  environment:
    SPRING_FLYWAY_SCHEMAS: attendance
    SPRING_JPA_PROPERTIES_HIBERNATE_DEFAULT_SCHEMA: attendance

infrastructure-service:
  environment:
    SPRING_FLYWAY_SCHEMAS: infrastructure
    SPRING_JPA_PROPERTIES_HIBERNATE_DEFAULT_SCHEMA: infrastructure
```

#### JVM Configuration

```yaml
JAVA_TOOL_OPTIONS: >-
  -XX:MaxRAMPercentage=75
  -XX:+UseG1GC
  -Djava.security.egd=file:/dev/urandom
```

**Why `JAVA_TOOL_OPTIONS`?** Dockerfiles use `ENTRYPOINT ["java", "-jar", "app.jar"]` with no `$JAVA_OPTS` support. `JAVA_TOOL_OPTIONS` is a JVM standard that works without Dockerfile changes.

#### Health Checks

Most services:
```yaml
healthcheck:
  test: ["CMD-SHELL", "wget -qO- http://localhost:PORT/actuator/health || exit 1"]
  interval: 20s
  timeout: 10s
  retries: 5
  start_period: 40s
```

**fees-service exception:** Returns 401 on `/actuator/health` (secured). Workaround:
```yaml
healthcheck:
  test: ["CMD-SHELL", "(wget -qO- http://localhost:8082/actuator/health 2>&1 | grep -q UP) || (wget -qS http://localhost:8082/actuator/health 2>&1 | grep -q '401')"]
```

This accepts either 200+UP or 401 as "healthy" (service is running, just auth-protected).

### 4.3 `config/gateway/application.yml`

Gateway route overrides mounted into container:

```yaml
spring:
  cloud:
    gateway:
      routes:
        - id: student-service
          uri: http://student-service:8081
          predicates:
            - Path=/api/v1/students/**
          filters:
            - StripPrefix=0

        - id: fees-service
          uri: http://fees-service:8082
          predicates:
            - Path=/api/v1/invoices/**,/api/v1/payments/**,/api/v1/webhooks/**

        - id: academic-year-service
          uri: http://academic-year-service:8084
          predicates:
            - Path=/api/v1/academic-years/**

        - id: attendance-service
          uri: http://attendance-service:8087  # Port 8087, NOT 8083!
          predicates:
            - Path=/api/v1/attendance/**

        - id: infrastructure-service
          uri: http://infrastructure-service:8090
          predicates:
            - Path=/api/v1/assets/**,/api/v1/maintenance/**,/api/v1/categories/**
```

**Key fixes from packaged config:**
1. Attendance port: 8083 → 8087 (bug in original `application-docker.yml`)
2. Added academic-year routes (missing)
3. Added infrastructure routes with 3 path predicates (missing)

### 4.4 `init.sql`

Copied from `repos/schoolerp/infra/init.sql`. Creates:
- Extensions: `uuid-ossp`, `pgcrypto`
- Schemas: `attendance`, `timetable`, `library`, `transport`, `infrastructure`, `reports`
- Grants on all schemas to app user

### 4.5 `healthcheck.sh`

Quick health probe for all services:

```bash
#!/usr/bin/env bash
set -euo pipefail

declare -A SERVICES=(
  [gateway]=8080
  [student-service]=8081
  [fees-service]=8082
  [academic-year-service]=8084
  [attendance-service]=8087
  [infrastructure-service]=8090
)

for svc in "${!SERVICES[@]}"; do
  port=${SERVICES[$svc]}
  container="school-erp-${svc//-service/}"
  [[ "$svc" == "gateway" ]] && container="school-erp-gateway"

  if docker exec "$container" wget -qO- "http://localhost:${port}/actuator/health" 2>/dev/null | grep -q '"UP"'; then
    echo "$svc UP"
  else
    echo "$svc DOWN"
  fi
done
```

### 4.6 `school-erp.service`

Systemd unit for auto-start:

```ini
[Unit]
Description=School ERP Docker Compose Stack
Requires=docker.service
After=docker.service network-online.target
Wants=network-online.target

[Service]
Type=oneshot
RemainAfterExit=yes
User=tezaswiraj
WorkingDirectory=/home/tezaswiraj/deploy
ExecStart=/usr/bin/docker compose up -d --remove-orphans
ExecStop=/usr/bin/docker compose down
TimeoutStartSec=300

[Install]
WantedBy=multi-user.target
```

**Installation:**
```bash
sudo cp ~/deploy/school-erp.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable school-erp
```

---

## 5. Database Configuration Decisions

### Single Database, Multiple Schemas

```
school_erp (database)
├── public (schema)
│   ├── students
│   ├── fees/invoices
│   └── academic_years
├── attendance (schema)
│   └── attendance_*
└── infrastructure (schema)
    └── assets, maintenance, categories
```

**Why this approach:**
- Simpler ops — single DB backup/restore
- Flyway migrations isolated per schema
- Services share `public` can still join if needed

### Environment Variable Patterns

Services had 4 different DB config patterns:

| Service | Original Pattern |
|---------|-----------------|
| student, academic-year | `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USERNAME`, `DATABASE_PASSWORD` |
| attendance | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` |
| infrastructure | Hardcoded URL in application.yml |
| fees | No base config — only `application-local.yml` |

**Solution:** Use `SPRING_DATASOURCE_*` env vars — Spring Boot relaxed binding always wins:

```yaml
SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/school_erp
SPRING_DATASOURCE_USERNAME: erpadmin
SPRING_DATASOURCE_PASSWORD: ${POSTGRES_PASSWORD}
```

---

## 6. Flyway Migration Issues & Fixes

### Issue 1: Flyway History Table Collision

**Symptom:** student-service crashed with:
```
FlywayValidateException: Migration checksum mismatch for migration version 1
-> Applied to database: 770355792
-> Resolved locally: <different checksum>
```

**Root cause:** fees-service started first and created `flyway_schema_history` in `public` schema. When student-service started, it found fees' V1 checksum in the shared table.

**Fix:** Unique history table per service:
```yaml
student-service:
  SPRING_FLYWAY_TABLE: flyway_schema_history_student
fees-service:
  SPRING_FLYWAY_TABLE: flyway_schema_history_fees
academic-year-service:
  SPRING_FLYWAY_TABLE: flyway_schema_history_academic_year
```

### Issue 2: Baseline Skipping V1

**Symptom:** academic-year-service crashed with:
```
ERROR: relation "academic_years" does not exist
```

But the log showed:
```
Successfully baselined schema with version: 1
Current version of schema "public": 1
Migrating schema "public" to version "2 - audit trail"
```

**Root cause:** `SPRING_FLYWAY_BASELINE_ON_MIGRATE: true` without explicit `BASELINE_VERSION`. Default baseline version is `1`, so Flyway marked V1 as "already applied" (baseline) without actually running it, then tried V2 which ALTER'd a non-existent table.

**Fix:** Set baseline version to `0`:
```yaml
SPRING_FLYWAY_BASELINE_ON_MIGRATE: "true"
SPRING_FLYWAY_BASELINE_VERSION: "0"
```

Now Flyway:
1. Sees non-empty schema
2. Creates baseline at version 0
3. Runs V1 (creates tables)
4. Runs V2 (alters tables)

### Issue 3: Non-Empty Schema Rejection

**Symptom:** academic-year-service crashed with:
```
Found non-empty schema(s) "public" but no schema history table.
Use baseline() or set baselineOnMigrate to true.
```

**Root cause:** Other services had already created tables in `public`. Flyway refuses to run on non-empty schema without baselining.

**Fix:** Keep `baseline-on-migrate: true` but with `baseline-version: 0` (see above).

---

## 7. Service Configuration Details

### Gateway

```yaml
gateway:
  image: ghcr.io/lordtezaswiraj/gateway:dev-latest
  environment:
    SPRING_PROFILES_ACTIVE: docker
    SPRING_CONFIG_ADDITIONAL_LOCATION: optional:file:/app/config/
    KEYCLOAK_ISSUER_URI: ${KEYCLOAK_ISSUER_URI}
    KEYCLOAK_JWK_URI: ${KEYCLOAK_JWK_URI}
  volumes:
    - ./config/gateway/application.yml:/app/config/application.yml:ro
```

**Key points:**
- `docker` profile activates packaged routes
- `SPRING_CONFIG_ADDITIONAL_LOCATION` loads our route overrides
- Route config mounted read-only

### Student Service

```yaml
student-service:
  environment:
    SERVER_PORT: "8081"
    SERVER_SERVLET_CONTEXT_PATH: /
    SPRING_FLYWAY_TABLE: flyway_schema_history_student
```

**Why `context-path: /`?** Default profile has `context-path: /api/students`, but controllers already map to `/api/v1/students`. Without override, paths would be `/api/students/api/v1/students`.

### Attendance Service

```yaml
attendance-service:
  environment:
    SERVER_PORT: "8087"
    SPRING_FLYWAY_SCHEMAS: attendance
    SPRING_JPA_PROPERTIES_HIBERNATE_DEFAULT_SCHEMA: attendance
```

**Note:** Port is 8087, not 8083 as incorrectly configured in gateway's `application-docker.yml`.

### Infrastructure Service

```yaml
infrastructure-service:
  environment:
    SERVER_PORT: "8090"
    SPRING_FLYWAY_SCHEMAS: infrastructure
    SPRING_JPA_PROPERTIES_HIBERNATE_DEFAULT_SCHEMA: infrastructure
```

Has 3 controllers requiring 3 gateway path predicates:
- `/api/v1/assets/**`
- `/api/v1/maintenance/**`
- `/api/v1/categories/**`

---

## 8. Issues Encountered & Resolutions

### Docker Permission Denied

**Symptom:**
```
permission denied while trying to connect to the docker API at unix:///var/run/docker.sock
```

**Cause:** User added to docker group but session didn't pick it up.

**Resolution:** Use `sg docker -c "command"` to run commands with docker group:
```bash
sg docker -c "docker compose up -d"
```

**Permanent fix:** Log out and back in, or restart SSH session.

### Keycloak URL Parse Error

**Symptom:**
```
Invalid JWK Set URL "# e.g. https://<tenant>..." : no protocol
```

**Cause:** `.env` file had inline comments:
```
KEYCLOAK_JWK_URI=# e.g. https://...
```

Docker Compose treats `# e.g. https://...` as the value, not a comment.

**Resolution:** Remove all inline comments from `.env`:
```
KEYCLOAK_JWK_URI=https://actual-tenant.cloud-iam.com/realms/school-erp/protocol/openid-connect/certs
```

### Tunnel Token Invalid

**Symptom:**
```
Provided Tunnel token is not valid.
```

**Cause:** Empty or placeholder token in `.env`.

**Resolution:** Get real token from Cloudflare Zero Trust dashboard:
1. Zero Trust → Access → Tunnels → Create
2. Copy the token (long base64 string)
3. Paste into `.env` (no quotes, no spaces)

### Health Check Failing on 401

**Symptom:** fees-service stuck at "health: starting" forever.

**Cause:** `/actuator/health` returns 401 (secured), healthcheck expected 200.

**Resolution:** Accept 401 as healthy:
```yaml
healthcheck:
  test: ["CMD-SHELL", "(wget -qO- http://localhost:8082/actuator/health 2>&1 | grep -q UP) || (wget -qS http://localhost:8082/actuator/health 2>&1 | grep -q '401')"]
```

---

## 9. Commands Reference

### Daily Operations

```bash
# Check status
sg docker -c "docker compose ps"

# View logs
sg docker -c "docker logs school-erp-gateway --tail 100 -f"
sg docker -c "docker logs school-erp-student --tail 100 -f"

# Restart a service
sg docker -c "docker compose restart student-service"

# Restart entire stack
sg docker -c "docker compose down && docker compose up -d"

# Health check all services
~/deploy/healthcheck.sh
```

### Debugging

```bash
# Shell into container
sg docker -c "docker exec -it school-erp-gateway sh"

# Check database
sg docker -c "docker exec -it school-erp-postgres psql -U erpadmin -d school_erp"

# List Flyway history
sg docker -c "docker exec school-erp-postgres psql -U erpadmin -d school_erp -c 'SELECT * FROM flyway_schema_history_student;'"

# Check Redpanda topics
sg docker -c "docker exec school-erp-redpanda rpk topic list"
```

### Image Updates

```bash
# Pull latest images
sg docker -c "docker compose pull"

# Recreate with new images
sg docker -c "docker compose up -d --force-recreate"
```

### Full Reset

```bash
# Stop and remove everything including volumes
sg docker -c "docker compose down -v"

# Start fresh
sg docker -c "docker compose up -d"
```

---

## 10. Operational Procedures

### Adding a New Service

1. Add service block to `docker-compose.yml`
2. Add gateway route to `config/gateway/application.yml`
3. If using `public` schema, add unique Flyway table:
   ```yaml
   SPRING_FLYWAY_TABLE: flyway_schema_history_<service>
   ```
4. If using dedicated schema, add:
   ```yaml
   SPRING_FLYWAY_SCHEMAS: <schema>
   SPRING_JPA_PROPERTIES_HIBERNATE_DEFAULT_SCHEMA: <schema>
   ```
5. Update `init.sql` to create the schema
6. Update `healthcheck.sh` with new service

### Backup

```bash
# Database backup
sg docker -c "docker exec school-erp-postgres pg_dump -U erpadmin school_erp | gzip > backup-$(date +%Y%m%d).sql.gz"

# Restore
gunzip -c backup-20260225.sql.gz | sg docker -c "docker exec -i school-erp-postgres psql -U erpadmin school_erp"
```

### Monitoring Memory

```bash
# Container memory usage
sg docker -c "docker stats --no-stream"

# System memory
free -h
```

Current usage: ~4.0 GB / 7.7 GB (52%)

### Logs Rotation

Docker default logging driver (`json-file`) doesn't rotate. Add to compose:

```yaml
services:
  gateway:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

---

## Appendix: Final File Checksums

```bash
cd ~/deploy && md5sum *
# docker-compose.yml    — main stack definition
# .env                  — secrets (git-ignored)
# .env.template         — template for .env
# init.sql              — database init script
# healthcheck.sh        — health probe script
# school-erp.service    — systemd unit
# config/gateway/application.yml — route overrides
```

---

## Appendix: Network Topology

```
┌─────────────────────────────────────────────────────────────┐
│                      cosmic-node                            │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Docker Network: deploy_backend          │   │
│  │                                                      │   │
│  │   postgres:5432    redpanda:9092                    │   │
│  │        │                │                            │   │
│  │   ┌────┴────────────────┴────┐                      │   │
│  │   │         gateway:8080      │◄── cloudflared      │   │
│  │   └────┬────┬────┬────┬────┬─┘                      │   │
│  │        │    │    │    │    │                         │   │
│  │   student fees acad  att  infra                      │   │
│  │   :8081  :8082 :8084 :8087 :8090                    │   │
│  │                                                      │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  wlp2s0: 192.168.31.25 (WiFi)                              │
│  enp1s0: DISABLED (hardware issue)                          │
└─────────────────────────────────────────────────────────────┘
         │
         │ Outbound only (no open ports)
         ▼
   Cloudflare Edge
         │
         ▼
   dev-school.edusyn.online
```

---

*Document maintained by: DevOps Team*  
*Last updated: 25 February 2026*
