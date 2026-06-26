# Deployment FAQ & Learnings

> A comprehensive guide documenting all learnings, issues, and solutions discovered during the deployment setup of the Tuition ERP application.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Docker Configuration](#docker-configuration)
3. [Environment Variables](#environment-variables)
4. [Database Connectivity](#database-connectivity)
5. [CORS Configuration](#cors-configuration)
6. [PM2 Process Management](#pm2-process-management)
7. [CI/CD Pipeline](#cicd-pipeline)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Regression: April 3, 2026 — Render Deploy Failure](#regression-april-3-2026--render-deploy-failure-latest-service)

---

## Architecture Overview

### Q: What is the deployment architecture?

**A:** We use a **single Docker image** approach that contains both the backend (Express API) and frontend (Next.js) applications.

```
┌─────────────────────────────────────────────────────────┐
│                 tuition-erp:latest                      │
│  ┌─────────────────────────────────────────────────┐   │
│  │                    Caddy                         │   │
│  │              (Reverse Proxy)                     │   │
│  │                 Port 3000                        │   │
│  └─────────────────────────────────────────────────┘   │
│           │                        │                    │
│           ▼                        ▼                    │
│  ┌─────────────────┐    ┌─────────────────────┐        │
│  │   Express API   │    │   Next.js Frontend  │        │
│  │   Port 3001     │    │      Port 3002      │        │
│  │   /api/*        │    │        /*           │        │
│  └─────────────────┘    └─────────────────────┘        │
│                                                         │
│              PM2 (Process Manager)                      │
└─────────────────────────────────────────────────────────┘
```

### Q: Why single image instead of separate images?

**A:** 
- **Simpler deployment**: One image to deploy, one service to manage
- **Shared resources**: Both apps share the same container resources
- **Atomic updates**: Both apps are always in sync
- **Cost effective**: Only one Render service needed

### Q: How do independent repo updates work?

**A:** Each repository (backend/frontend) can update the image independently using the `COPY --from=existing` pattern:

**Backend updates:**
```dockerfile
# Pull existing image to get frontend build
ARG EXISTING_IMAGE=ghcr.io/lordtezaswiraj/tuition-erp:latest
FROM ${EXISTING_IMAGE} AS existing

# Build new backend
FROM node:20-alpine AS builder
# ... build backend ...

# Final image
FROM node:20-alpine
COPY --from=existing /app/frontend ./frontend  # Keep existing frontend
COPY --from=builder /app/dist ./dist           # New backend
```

**Frontend updates:**
```dockerfile
# Pull existing image (has backend)
ARG EXISTING_IMAGE=ghcr.io/lordtezaswiraj/tuition-erp:latest
FROM ${EXISTING_IMAGE} AS base

# Build new frontend
FROM node:20-alpine AS builder
# ... build frontend ...

# Final: existing image + new frontend
FROM base
RUN rm -rf ./frontend/*
COPY --from=builder /app/.next/standalone ./frontend
```

---

## Docker Configuration

### Q: What base image should we use?

**A:** `node:20-alpine` - Alpine-based for smaller image size (~150MB vs ~900MB for full node image).

### Q: What's the structure inside the container?

```
/app
├── dist/                 # Backend compiled TypeScript
├── frontend/             # Next.js standalone build
│   ├── server.js         # Next.js server
│   ├── public/           # Static assets
│   └── .next/            # Next.js build output
├── node_modules/         # Production dependencies
├── prisma/               # Prisma schema and migrations
├── ecosystem.config.js   # PM2 configuration
├── Caddyfile             # Caddy reverse proxy config
├── start.sh              # Container entrypoint
└── package.json
```

### Q: What's the Caddyfile configuration?

```caddyfile
:3000 {
    # API routes → Backend (port 3001)
    handle /api/* {
        reverse_proxy localhost:3001
    }
    
    # Health check → Backend
    handle /health {
        reverse_proxy localhost:3001
    }
    
    # Everything else → Frontend (port 3002)
    handle {
        reverse_proxy localhost:3002
    }
}
```

### Q: How does the container start?

The `start.sh` script:
1. Starts Caddy in background (reverse proxy)
2. Starts PM2 with both API and frontend processes
3. PM2 runs in foreground to keep container alive

---

## Environment Variables

### Q: Why did `--env-file` not work correctly?

**A:** Docker's `--env-file` flag reads values **literally**. If your `.env` file has:

```env
DATABASE_URL="postgresql://..."
```

The value becomes `"postgresql://..."` (WITH the quotes), causing connection failures.

**Solution:** Remove quotes from `.env` file values:

```env
# ❌ Wrong
DATABASE_URL="postgresql://user:pass@host:5432/db"

# ✅ Correct
DATABASE_URL=postgresql://user:pass@host:5432/db
```

### Q: How do environment variables flow in the container?

```
Docker --env-file → Container Environment → PM2 → Application
```

**Critical:** PM2's `ecosystem.config.js` must inherit container environment:

```javascript
// ❌ Wrong - Only NODE_ENV and PORT are passed
env: {
    NODE_ENV: 'production',
    PORT: 3001
}

// ✅ Correct - Spread operator inherits ALL container env vars
env: {
    ...process.env,
    NODE_ENV: 'production',
    PORT: 3001
}
```

### Q: What environment variables are required?

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | Backend port (internal) | `3001` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://...` |
| `JWT_SECRET` | JWT signing secret | `your-secret-key` |
| `JWT_REFRESH_SECRET` | Refresh token secret | `your-refresh-secret` |
| `CORS_ORIGIN` | Allowed origins (comma-separated) | `http://localhost:3000,https://app.example.com` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your-cloud-name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `123456789` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `abc123...` |

---

## Database Connectivity

### Q: Why can't Docker connect to Supabase?

**A:** Supabase's direct connection (`db.xxx.supabase.co`) uses **IPv6 only**. Docker containers often don't have proper IPv6 connectivity.

```bash
# Direct connection resolves to IPv6 only
$ nslookup db.hbultmhdohwumptwlgub.supabase.co
Address: 2406:da12:b78:de0c:bdff:ea2d:1ffa:24bc  # IPv6 - Docker can't reach

# Pooler connection has IPv4
$ nslookup aws-0-ap-northeast-2.pooler.supabase.com
Address: 43.200.12.34  # IPv4 - Docker can reach ✅
```

**Solution:** Use the **Supabase Connection Pooler** for runtime connections:

```env
# ❌ Direct connection (IPv6 - doesn't work in Docker)
DATABASE_URL=postgresql://postgres:PASSWORD@db.xxx.supabase.co:5432/postgres

# ✅ Transaction pooler (IPv4 - works in Docker)
DATABASE_URL=postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres
```

### Q: What are the Supabase connection types?

| Type | Port | Use Case | Works in Docker? |
|------|------|----------|------------------|
| **Direct** | 5432 | Migrations, local dev | ❌ (IPv6 only) |
| **Session Pooler** | 5432 | Long connections | ⚠️ (Region dependent) |
| **Transaction Pooler** | 6543 | Runtime queries | ✅ (IPv4) |

### Q: Why do migrations fail with the pooler?

**A:** Prisma migrations require direct database access to:
- Create/modify schema
- Acquire locks
- Run DDL statements

The connection pooler (PgBouncer) doesn't support these operations properly.

**Solution:** Run migrations locally or in CI using the **direct connection**:

```bash
# In CI/CD or local development
export DATABASE_URL="postgresql://postgres:PASSWORD@db.xxx.supabase.co:5432/postgres"
npx prisma migrate deploy

# In runtime (Docker container)
export DATABASE_URL="postgresql://postgres.xxx:PASSWORD@pooler.supabase.com:6543/postgres"
```

### Q: What's the correct order for database setup?

1. **Migrate first** → Creates database tables/schema
2. **Seed after** → Populates tables with initial data

```bash
# Step 1: Run migrations (creates tables)
npx prisma migrate deploy

# Step 2: Seed database (creates admin user, etc.)
npx prisma db seed
```

### Q: What is the "Tenant or user not found" error?

**A:** This error occurs when the **connection pooler region doesn't match your Supabase project region**.

**Our experience:**
```bash
# ❌ Wrong region (ap-south-1) - Our project is NOT in this region
DATABASE_URL=postgresql://postgres.xxx:PASSWORD@aws-0-ap-south-1.pooler.supabase.com:6543/postgres
# Error: "Tenant or user not found"

# ✅ Correct region (ap-northeast-2) - Matches our Supabase project
DATABASE_URL=postgresql://postgres.xxx:PASSWORD@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres
```

**How to find your correct region:**
1. Go to Supabase Dashboard → **Project Settings** → **Database**
2. Look at the **Connection string** section
3. Copy the exact URL from "Transaction pooler" - it will have the correct region

**Common regions:**
- `aws-0-us-east-1` - US East (N. Virginia)
- `aws-0-us-west-1` - US West (N. California)
- `aws-0-eu-west-1` - EU (Ireland)
- `aws-0-ap-south-1` - Asia Pacific (Mumbai)
- `aws-0-ap-northeast-2` - Asia Pacific (Seoul)
- `aws-0-ap-southeast-1` - Asia Pacific (Singapore)

### Q: What is the correct pooler connection string format?

**A:** The format is:
```
postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:PORT/postgres
```

**Components:**
| Part | Description | Example |
|------|-------------|---------|
| `postgres.PROJECT_REF` | Username with project reference | `postgres.hbultmhdohwumptwlgub` |
| `PASSWORD` | Your database password | `your-db-password` |
| `aws-0-REGION` | AWS region of your project | `aws-0-ap-northeast-2` |
| `PORT` | 5432 (session) or 6543 (transaction) | `6543` |

**Note:** The username format changed from `postgres:password` (direct) to `postgres.project_ref:password` (pooler).

### Q: When should I use each connection type?

| Scenario | Connection Type | Port | Reason |
|----------|----------------|------|--------|
| **Running migrations** | Direct | 5432 | Needs DDL support, locks |
| **Seeding database** | Direct | 5432 | Bulk inserts, transactions |
| **Local development** | Direct | 5432 | Full database access |
| **Docker runtime** | Transaction Pooler | 6543 | IPv4 connectivity |
| **Production API** | Transaction Pooler | 6543 | Connection pooling, scalability |
| **Long-running queries** | Session Pooler | 5432 | Maintains connection state |

### Q: How do we handle dual connection strings?

**A:** Use different connection strings for different contexts:

**Option 1: Render predeploy command (migrations use direct)**
```yaml
# render.yaml
services:
  - type: web
    name: tuition-erp
    envVars:
      - key: DATABASE_URL
        value: postgresql://postgres.xxx:PASS@pooler.supabase.com:6543/postgres
      - key: DIRECT_DATABASE_URL
        value: postgresql://postgres:PASS@db.xxx.supabase.co:5432/postgres
    preDeployCommand: DATABASE_URL=$DIRECT_DATABASE_URL npx prisma migrate deploy
```

**Option 2: CI/CD handles migrations separately**
```yaml
# GitHub Actions
- name: Run Migrations
  env:
    DATABASE_URL: ${{ secrets.DIRECT_DATABASE_URL }}
  run: npx prisma migrate deploy
```

---

## CORS Configuration

### Q: Why was CORS failing?

**A:** Multiple layers of configuration, each overriding the previous:

```
Code Defaults → .env File → PM2 env → Final Value
```

**Issue 1:** Code defaults only had `localhost:3001`:
```typescript
// src/config/index.ts
corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3001'  // Missing 3000!
```

**Issue 2:** `.env` file didn't include `localhost:3000`:
```env
CORS_ORIGIN=http://localhost:3001,...  # Missing frontend origin!
```

**Issue 3:** PM2 wasn't passing environment variables (see PM2 section).

**Solution:** Fix all three layers:

```typescript
// config/index.ts - Include both ports
corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:3001'
```

```env
# .env - Include all origins
CORS_ORIGIN=http://localhost:3000,http://localhost:3001,https://your-domain.com
```

### Q: How does CORS work with Caddy proxy?

Caddy proxies requests, but the **Origin header** is preserved. The backend must allow the original origin:

```
Browser (localhost:3000) → Caddy (:3000) → API (:3001)
                                              ↓
                            Checks: Is "localhost:3000" allowed?
```

---

## PM2 Process Management

### Q: What is PM2 and why use it?

**A:** PM2 is a process manager that:
- Runs multiple Node.js processes
- Auto-restarts on crashes
- Provides clustering
- Manages logs

### Q: What's the PM2 configuration?

```javascript
// ecosystem.config.js
module.exports = {
  apps: [
    {
      name: 'api',
      script: './dist/app.js',
      instances: 1,
      exec_mode: 'cluster',
      env: {
        ...process.env,      // ← Critical: inherit container env
        NODE_ENV: 'production',
        PORT: 3001
      }
    },
    {
      name: 'frontend',
      script: './frontend/server.js',
      instances: 1,
      exec_mode: 'cluster',
      env: {
        ...process.env,      // ← Critical: inherit container env
        NODE_ENV: 'production',
        PORT: 3002,
        HOSTNAME: '0.0.0.0'
      }
    }
  ]
};
```

### Q: Why wasn't PM2 passing environment variables?

**A:** The original config explicitly set only `NODE_ENV` and `PORT`, which **replaced** all other env vars:

```javascript
// ❌ This REPLACES all environment variables
env: {
    NODE_ENV: 'production',
    PORT: 3001
}
// DATABASE_URL, JWT_SECRET, etc. are NOT available!

// ✅ This INHERITS and extends environment variables
env: {
    ...process.env,  // Spread operator includes all container env vars
    NODE_ENV: 'production',
    PORT: 3001
}
```

---

## CI/CD Pipeline

### Q: What's the GitHub Actions workflow?

```yaml
name: Build and Deploy

on:
  push:
    branches: [master]  # Production branch

jobs:
  build-and-push:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Login to GHCR
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Build and Push
        uses: docker/build-push-action@v5
        with:
          push: true
          tags: ghcr.io/${{ github.repository_owner }}/tuition-erp:latest
          build-args: |
            EXISTING_IMAGE=ghcr.io/${{ github.repository_owner }}/tuition-erp:latest
      
      - name: Trigger Render Deploy
        run: curl -X POST "${{ secrets.RENDER_DEPLOY_HOOK_URL }}"
```

### Q: How does Render deployment work?

1. GitHub Actions pushes new image to GHCR
2. Webhook triggers Render deployment
3. Render pulls new image from GHCR
4. Render runs predeploy command (migrations)
5. Render starts new container

```yaml
# render.yaml
services:
  - type: web
    name: tuition-erp
    runtime: image
    image:
      url: ghcr.io/lordtezaswiraj/tuition-erp:latest
    plan: starter
    preDeployCommand: npx prisma migrate deploy
```

### Q: What secrets need to be configured?

**GitHub Repository Secrets:**
- `RENDER_DEPLOY_HOOK_URL` - Render deploy webhook URL

**Render Environment Variables:**
- `DATABASE_URL` - Direct connection for migrations, pooler for runtime
- `JWT_SECRET`
- `JWT_REFRESH_SECRET`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CORS_ORIGIN`

---

## Troubleshooting Guide

### Issue: "Can't reach database server"

**Cause:** Docker can't connect to Supabase via IPv6.

**Our experience:**
```
Error: Can't reach database server at `db.hbultmhdohwumptwlgub.supabase.co:5432`
```

**Why it happens:**
- Supabase direct connection only has IPv6 address
- Docker's default networking doesn't support IPv6 properly
- Even `--network host` doesn't help on Windows

**Solution:** Use the connection pooler URL (has IPv4):
```env
# ❌ Direct connection - IPv6 only, Docker can't reach
DATABASE_URL=postgresql://postgres:PASSWORD@db.xxx.supabase.co:5432/postgres

# ✅ Transaction pooler - IPv4, Docker can reach
DATABASE_URL=postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres
```

**Verify DNS resolution:**
```bash
# Check what IP addresses are available
nslookup db.xxx.supabase.co           # Only IPv6 ❌
nslookup aws-0-region.pooler.supabase.com  # Has IPv4 ✅
```

### Issue: "Tenant or user not found"

**Cause:** Wrong region in pooler URL or incorrect username format.

**Our experience:**
We initially used `aws-0-ap-south-1` but our project was in `ap-northeast-2`.

**Solution:** 
1. Go to Supabase dashboard → Database → Connection string
2. Copy the EXACT URL from "Transaction pooler"
3. Username must be `postgres.PROJECT_REF` (with dot, not colon)

**Debug:**
```bash
# Check if you can resolve the hostname
nslookup aws-0-ap-northeast-2.pooler.supabase.com

# Test connection with psql (if installed)
psql "postgresql://postgres.xxx:PASS@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres"
```

### Issue: Migrations stuck/timeout (25+ minutes)

**Cause:** Using transaction pooler (port 6543) for migrations.

**Our experience:**
Ran `npx prisma migrate deploy` inside Docker container with pooler URL - it hung for 25+ minutes.

**Why it happens:**
- Transaction pooler uses PgBouncer in transaction mode
- Migrations need to hold locks and run DDL statements
- PgBouncer doesn't support these operations

**Solution:** Run migrations with direct connection (outside Docker or in CI):
```bash
# Locally (your machine can reach IPv6)
DATABASE_URL="postgresql://postgres:PASSWORD@db.xxx.supabase.co:5432/postgres" \
  npx prisma migrate deploy

# Don't run migrations inside Docker container!
```

### Issue: CORS errors in browser

**Cause:** Origin not in allowed list.

**Solution:**
1. Check `CORS_ORIGIN` in `.env` includes the frontend URL
2. Verify PM2 config uses `...process.env`
3. Restart container after changes

### Issue: 500 errors on API calls

**Cause:** Could be database, environment variables, or code error.

**Debug steps:**
```bash
# Check container logs
docker logs tuition-erp-test --tail 50

# Check environment inside container
docker exec tuition-erp-test printenv | grep DATABASE

# Test database connection
docker exec tuition-erp-test node -e "console.log(process.env.DATABASE_URL)"
```

### Issue: Migrations stuck/timeout

**Cause:** Using pooler connection for migrations.

**Solution:** Use direct connection for migrations:
```bash
DATABASE_URL="postgresql://postgres:PASSWORD@db.xxx.supabase.co:5432/postgres" npx prisma migrate deploy
```

### Issue: Container health check failing

**Cause:** API not responding on expected port.

**Debug:**
```bash
# Check if processes are running
docker exec tuition-erp-test pm2 list

# Check Caddy logs
docker exec tuition-erp-test cat /var/log/caddy.log

# Test health endpoint directly
docker exec tuition-erp-test wget -qO- http://localhost:3001/health
```

---

## Step-by-Step Debugging Workflows

> These are the exact steps we followed to debug and resolve issues. Follow these when you encounter similar problems.

### Workflow 1: Debugging "500 Internal Server Error" on Login

**Symptoms:**
- Frontend shows 500 error
- Login/API calls failing
- No clear error in browser

**Step-by-step resolution:**

```bash
# Step 1: Check container logs for errors
docker logs tuition-erp-test --tail 50

# Look for: Database errors, connection issues, missing env vars
```

```bash
# Step 2: Verify environment variables are set correctly
docker exec tuition-erp-test printenv | grep -E "(DATABASE|JWT|CORS)"

# Expected: All required vars should be present with correct values
```

```bash
# Step 3: Check if DATABASE_URL is correct (no extra quotes)
docker exec tuition-erp-test node -e "console.log(process.env.DATABASE_URL)"

# ❌ Bad: "postgresql://..." (with quotes)
# ✅ Good: postgresql://... (without quotes)
```

```bash
# Step 4: Test database connectivity from inside container
docker exec tuition-erp-test node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.\$connect().then(() => console.log('Connected!')).catch(e => console.error(e));
"
```

**If database connection fails:**
→ Go to Workflow 2 (Database Connection Issues)

**If CORS error in browser console:**
→ Go to Workflow 3 (CORS Issues)

---

### Workflow 2: Debugging Database Connection Issues

**Symptoms:**
- "Can't reach database server"
- "Tenant or user not found"
- Connection timeout

**Step-by-step resolution:**

```bash
# Step 1: Check DNS resolution from your machine
nslookup db.xxx.supabase.co
# If only IPv6 addresses → Docker can't reach it

nslookup aws-0-REGION.pooler.supabase.com
# If IPv4 addresses present → Use this hostname instead
```

```bash
# Step 2: Verify your Supabase project region
# Go to: Supabase Dashboard → Project Settings → General
# Note the region (e.g., "Northeast Asia (Seoul)")
```

```bash
# Step 3: Get the correct connection pooler URL
# Go to: Supabase Dashboard → Project Settings → Database → Connection string
# Select: "Transaction pooler" (port 6543)
# Copy the EXACT URL - don't try to construct it manually!
```

```bash
# Step 4: Update your .env file
# Remove any quotes from the value!

# ❌ Wrong
DATABASE_URL="postgresql://postgres.xxx:pass@pooler.supabase.com:6543/postgres"

# ✅ Correct
DATABASE_URL=postgresql://postgres.xxx:pass@pooler.supabase.com:6543/postgres
```

```bash
# Step 5: Restart container with updated .env
docker stop tuition-erp-test
docker rm tuition-erp-test
docker run -d -p 3000:3000 --name tuition-erp-test --env-file ".env" ghcr.io/lordtezaswiraj/tuition-erp:latest
```

```bash
# Step 6: Verify connection works
docker logs tuition-erp-test --tail 20
# Should see: "Server running on port 3001" without database errors
```

---

### Workflow 3: Debugging CORS Errors

**Symptoms:**
- Browser console shows: "Access-Control-Allow-Origin" error
- API calls blocked
- Login fails with network error

**Step-by-step resolution:**

```bash
# Step 1: Check what origins are configured
docker exec tuition-erp-test printenv | grep CORS

# Expected: CORS_ORIGIN=http://localhost:3000,http://localhost:3001,...
```

```bash
# Step 2: If CORS_ORIGIN doesn't include your frontend URL, check .env file
cat .env | grep CORS

# Make sure it includes ALL origins you need:
# CORS_ORIGIN=http://localhost:3000,http://localhost:3001,https://yourdomain.com
```

```bash
# Step 3: Check PM2 is passing environment variables
# Read ecosystem.config.js and verify it has:
#   env: {
#     ...process.env,  ← This is CRITICAL
#     NODE_ENV: 'production',
#     PORT: 3001
#   }
```

```bash
# Step 4: If PM2 config was wrong, you need to rebuild the image
docker build -t ghcr.io/lordtezaswiraj/tuition-erp:latest .
```

```bash
# Step 5: Restart container
docker stop tuition-erp-test && docker rm tuition-erp-test
docker run -d -p 3000:3000 --name tuition-erp-test --env-file ".env" ghcr.io/lordtezaswiraj/tuition-erp:latest
```

```bash
# Step 6: Verify CORS header in response
curl -I -X OPTIONS http://localhost:3000/api/auth/login \
  -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: POST"

# Should see: Access-Control-Allow-Origin: http://localhost:3000
```

---

### Workflow 4: Debugging Migrations

**Symptoms:**
- `npx prisma migrate deploy` hangs
- Migrations timeout after 25+ minutes
- "Schema engine error"

**Step-by-step resolution:**

```bash
# Step 1: NEVER run migrations inside Docker container with pooler URL
# The transaction pooler doesn't support DDL operations!
```

```bash
# Step 2: Get direct connection URL from Supabase
# Go to: Supabase Dashboard → Project Settings → Database → Connection string
# Select: "URI" (direct connection, port 5432)
```

```bash
# Step 3: Run migrations locally with direct connection
cd D:\Documents\backend\tuition-erp

# PowerShell - set env var temporarily
$env:DATABASE_URL="postgresql://postgres:PASSWORD@db.xxx.supabase.co:5432/postgres"
npx prisma migrate deploy
```

```bash
# Step 4: After migrations succeed, run seed
npx prisma db seed
```

```bash
# Step 5: Verify tables exist
npx prisma studio
# This opens a browser UI to view your database
```

---

### Workflow 5: Environment Variable Issues

**Symptoms:**
- App behavior different from expected
- Values have extra characters
- Variables undefined inside container

**Step-by-step resolution:**

```bash
# Step 1: Check your .env file format
cat .env

# ❌ Common mistakes:
DATABASE_URL="postgresql://..."     # Quotes included literally
JWT_SECRET= mysecret                # Space after =
CORS_ORIGIN=http://a.com, http://b.com  # Spaces in comma-separated list

# ✅ Correct format:
DATABASE_URL=postgresql://...
JWT_SECRET=mysecret
CORS_ORIGIN=http://a.com,http://b.com
```

```bash
# Step 2: Check values inside container
docker exec tuition-erp-test printenv

# Compare with what's in your .env file
# They should match exactly
```

```bash
# Step 3: Check if PM2 is overriding values
docker exec tuition-erp-test cat /app/ecosystem.config.js

# The env block MUST have ...process.env spread operator
```

```bash
# Step 4: If ecosystem.config.js is wrong, fix it and rebuild
# Edit ecosystem.config.js locally
# Rebuild image: docker build -t ghcr.io/lordtezaswiraj/tuition-erp:latest .
# Restart container
```

---

### Workflow 6: Complete Fresh Start

**When to use:** Nothing is working and you want to start clean.

```bash
# Step 1: Stop and remove all containers
docker stop tuition-erp-test
docker rm tuition-erp-test

# Step 2: Remove the image
docker rmi ghcr.io/lordtezaswiraj/tuition-erp:latest

# Step 3: Verify .env file is correct
# - No quotes around values
# - Correct DATABASE_URL (pooler for Docker)
# - CORS_ORIGIN includes all needed origins

# Step 4: Rebuild backend image
cd D:\Documents\backend\tuition-erp
docker build -t ghcr.io/lordtezaswiraj/tuition-erp:latest .

# Step 5: If you have frontend changes, rebuild that too
cd D:\Documents\frontend\tuition-erp
docker build -t ghcr.io/lordtezaswiraj/tuition-erp:latest \
  --build-arg EXISTING_IMAGE=ghcr.io/lordtezaswiraj/tuition-erp:latest .

# Step 6: Run migrations (with direct connection, locally)
cd D:\Documents\backend\tuition-erp
$env:DATABASE_URL="postgresql://postgres:PASS@db.xxx.supabase.co:5432/postgres"
npx prisma migrate deploy
npx prisma db seed

# Step 7: Start fresh container
docker run -d -p 3000:3000 --name tuition-erp-test \
  --env-file "D:\Documents\backend\tuition-erp\.env" \
  ghcr.io/lordtezaswiraj/tuition-erp:latest

# Step 8: Wait for startup and check logs
Start-Sleep -Seconds 10
docker logs tuition-erp-test --tail 30

# Step 9: Test
# Open http://localhost:3000/login in browser
```

---

## Quick Reference

### Local Docker Testing

```bash
# Build image
docker build -t ghcr.io/lordtezaswiraj/tuition-erp:latest .

# Run container
docker run -d -p 3000:3000 --name tuition-erp-test \
  --env-file ".env" \
  ghcr.io/lordtezaswiraj/tuition-erp:latest

# Check logs
docker logs tuition-erp-test --tail 20

# Stop and remove
docker stop tuition-erp-test && docker rm tuition-erp-test
```

### Push to GHCR

```bash
# Login
echo $GITHUB_TOKEN | docker login ghcr.io -u USERNAME --password-stdin

# Push
docker push ghcr.io/lordtezaswiraj/tuition-erp:latest
```

### Database Commands

```bash
# Run migrations (use direct connection)
DATABASE_URL="postgresql://postgres:PASS@db.xxx.supabase.co:5432/postgres" \
  npx prisma migrate deploy

# Seed database
npx prisma db seed

# Check database tables
npx prisma studio
```

---

## Regression: April 3, 2026 — Render Deploy Failure (`:latest` service)

### Summary

After pushing multiple commits to `master` across both repos (backend `tuition-erp` and frontend `tuition-erpx`), the Render `:latest` service deploy failed with status `update_failed`. Two distinct issues were identified.

---

### Issue 1: Race Condition — Backend Image Pushed Without Frontend

**Symptoms:**
- Render logs showed: `No frontend found, running API only`
- Render scanned for port 3001 (PORT env var) but it never opened
- Deploy timed out after ~15 minutes: `Port scan timeout reached, failed to detect open port 3001`

**Root Cause:**

The backend and frontend CI workflows (`deploy-render.yml` in each repo) run independently. Both push to the **same image tags** (`:prod`, `:latest`) and both trigger the **same Render deploy hook**.

When both repos are pushed to `master` at roughly the same time:

1. Backend workflow starts → builds image using `Dockerfile.render` (layers new backend onto existing image that has frontend)
2. Frontend workflow starts → builds image using `Dockerfile.render` (layers new frontend onto existing image that has backend)
3. Backend workflow finishes first → pushes `:latest` with updated backend + existing frontend ✅
4. **Backend workflow triggers Render deploy hook** → Render starts pulling
5. BUT — in this case, the backend workflow's `check-base` step failed to pull the existing `:prod`/`:latest` image (transient GHCR issue, stderr suppressed by `2>/dev/null`), so it fell back to `use_bootstrap=true` → used `Dockerfile.bootstrap` → **pushed a backend-only image with no frontend**
6. Render pulled this backend-only image → `start.sh` checked `[ -f /app/frontend/server.js ]` → file didn't exist → `No frontend found, running API only` → backend started on 3002 → port 3001 never opened → timeout
7. Frontend workflow finished later → pushed `:latest` again with frontend included → but Render had already failed

**Timeline from Render logs:**

| Time (UTC) | Event |
|---|---|
| 13:59:52 | Deploy started, pulling `sha256:be112acf0...` (no frontend) |
| 14:00:35 | `Backend is ready on port 3002` |
| 14:00:35 | `No frontend found, running API only` |
| 14:01–14:05 | `Continuing to scan for open port 3001...` (repeated) |
| 14:05:41 | `Port scan timeout reached` |
| 14:14:56 | `Timed Out` → `update_failed` |

**Evidence:**
- Image SHA Render deployed (`sha256:be112acf0...`) ≠ current `:latest` SHA (`sha256:da15f368e...`)
- Running the current `:latest` locally confirmed frontend exists at `/app/frontend/server.js`
- The failed image was an intermediate backend-only build

**Resolution:**

Manually re-triggered the Render deploy after the frontend workflow completed. Render pulled the correct image (with frontend) and the service went `live`.

**Prevention:**

The deploy hook should only be triggered by the **last workflow to complete**, not by both independently. Options:
- Remove deploy hook from backend workflow; only frontend workflow triggers Render (since frontend always runs after backend and layers on top)
- Add a coordination mechanism (e.g., a GitHub Actions workflow that waits for both to complete before triggering Render)
- Use separate image tags per workflow stage (e.g., backend pushes `:backend-latest`, frontend uses that as base and pushes `:latest`)

---

### Issue 2: Next.js Proxy Targeting Wrong Port (3000 instead of 3002)

**Symptoms:**
- After re-deploy succeeded and both backend + frontend were running, API calls from the frontend failed
- Render logs showed:
  ```
  Error: connect ECONNREFUSED 127.0.0.1:3000
  Failed to proxy http://127.0.0.1:3000/api/v1/tenant/validate
  Failed to proxy http://127.0.0.1:3000/api/v1/auth/login
  ```
- Render also reported: `Detected service running on port 3001 with additional ports HTTP:3002`

**Root Cause:**

The `next.config.ts` `rewrites()` function uses `process.env.INTERNAL_API_URL` to determine the backend proxy destination:

```typescript
async rewrites() {
  const apiDestination = process.env.INTERNAL_API_URL || 'http://127.0.0.1:3000';
  return [
    { source: '/api/:path*', destination: `${apiDestination}/api/:path*` },
    { source: '/health', destination: `${apiDestination}/health` },
  ];
}
```

**Critical detail:** Next.js `rewrites()` are evaluated during `npm run build` and the resolved URLs are **baked into `.next/routes-manifest.json`**. This is a static artifact — runtime environment variables do NOT override it.

In `tuition-erpx/Dockerfile.render`, the builder stage did **not** set `INTERNAL_API_URL`:

```dockerfile
# Stage 1: Build Frontend
FROM node:20.18-alpine AS builder
# ... no INTERNAL_API_URL set here ...
RUN npm run build  # ← rewrites() reads process.env.INTERNAL_API_URL → undefined → falls back to port 3000

# Stage 2: Production
FROM ${BASE_IMAGE} AS production
ENV INTERNAL_API_URL=http://127.0.0.1:3001  # ← Too late, and wrong port (was 3001, should be 3002)
```

This meant:
- `routes-manifest.json` had `"destination": "http://127.0.0.1:3000/api/:path*"` permanently baked in
- Backend runs on port **3002** inside the container (set by `start.sh`)
- Every frontend-to-backend proxy request went to port 3000 (nothing listening) → `ECONNREFUSED`

**Verification:**

Inspected the deployed image's routes manifest:
```bash
$ docker run --rm ghcr.io/lordtezaswiraj/tuition-erp:latest \
    cat /app/frontend/.next/routes-manifest.json | grep destination

"destination": "http://127.0.0.1:3000/api/:path*"   # ← Wrong!
"destination": "http://127.0.0.1:3000/health"        # ← Wrong!
```

Also confirmed the standalone `server.js` embeds `nextConfig` as a serialized JSON object and does NOT re-execute `next.config.ts` at runtime — further proving runtime `ENV` cannot help.

**Fix applied in `tuition-erpx/Dockerfile.render`:**

```dockerfile
# Stage 1: Build Frontend
FROM node:20.18-alpine AS builder
# ...
# Must be set at build time - Next.js rewrites() bakes destinations into routes manifest
ENV INTERNAL_API_URL=http://127.0.0.1:3002
# ...
RUN npm run build

# Stage 2: Production
FROM ${BASE_IMAGE} AS production
# Runtime override (matches backend port from start.sh)
ENV INTERNAL_API_URL=http://127.0.0.1:3002
```

**Key changes:**
1. Added `ENV INTERNAL_API_URL=http://127.0.0.1:3002` to the **builder stage** so `npm run build` bakes the correct port into `routes-manifest.json`
2. Fixed the production stage `ENV` from `3001` to `3002` to match the backend port set in `start.sh`

**Commit:** `fix: set INTERNAL_API_URL at build time for Next.js rewrites to proxy to port 3002`

---

### Key Takeaways

1. **Next.js `rewrites()` are build-time only** — the resolved URLs are serialized into `routes-manifest.json` and cannot be changed at runtime. Any environment variable used in `rewrites()` must be set during `npm run build`.
2. **Standalone `server.js` does not re-read `next.config.ts`** — it uses the pre-serialized config embedded directly in the file.
3. **Multi-repo CI/CD with shared image tags creates race conditions** — when both workflows push to `:latest` and trigger the same deploy hook, the order of completion determines whether the image is complete or intermediate.
4. **Always inspect the actual deployed artifact** — don't assume the image has what you expect. Use `docker run --rm <image> cat /path/to/file` to verify baked config files like `routes-manifest.json`.
5. **Suppress-and-fallback patterns (`2>/dev/null || fallback`) hide failures** — the backend workflow silently fell back to bootstrap mode because the base image pull failure was swallowed.

---

## Lessons Learned

1. **Docker networking is different** - IPv6, DNS resolution, and network modes behave differently than host machine
2. **Environment variables have layers** - Code defaults → .env → PM2 → Runtime
3. **Always use spread operator in PM2** - `...process.env` is essential
4. **No quotes in .env for Docker** - `--env-file` reads values literally
5. **Supabase needs pooler for Docker** - Direct connection is IPv6 only
6. **Migrations need direct connection** - Pooler doesn't support DDL operations
7. **Test locally before pushing** - Docker issues are easier to debug locally
8. **Check logs at each layer** - Caddy, PM2, and application logs tell different stories
9. **Next.js rewrites are build-time artifacts** - `INTERNAL_API_URL` must be set during `npm run build`, not at runtime
10. **Multi-repo CI/CD needs deployment coordination** - Avoid race conditions where intermediate images reach production

---

*Last updated: April 3, 2026*
