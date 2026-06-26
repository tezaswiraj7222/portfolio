# Host-Based Multi-Tenancy: Low-Level Design & Technical Research

> **Document Version:** 2.0  
> **Created:** January 16, 2026  
> **Author:** Architecture Team  
> **Status:** Research & Implementation Guide

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Current Implementation Analysis](#3-current-implementation-analysis)
4. [Technical Research & Best Practices](#4-technical-research--best-practices)
5. [Low-Level Design (LLD)](#5-low-level-design-lld)
6. [Algorithm Specification](#6-algorithm-specification)
7. [Implementation Plan](#7-implementation-plan)
8. [Edge Cases & Error Handling](#8-edge-cases--error-handling)
9. [Testing Strategy](#9-testing-strategy)
10. [Migration Strategy](#10-migration-strategy)

---

## 1. Executive Summary

This document provides a comprehensive technical analysis and design for implementing **robust host-based multi-tenancy** in our Tuition ERP system. The goal is to resolve current architectural issues with AsyncLocalStorage context propagation and create a production-ready, battle-tested solution.

### Key Objectives

1. **Reliable tenant context propagation** across all async operations
2. **Zero context leakage** between concurrent requests
3. **Backward compatibility** with existing header-based tenant resolution
4. **Minimal performance overhead**
5. **Clear error handling** for edge cases

---

## 2. Problem Statement

### 2.1 Current Issues Identified

#### Issue 1: AsyncLocalStorage Context Loss

**Problem:** The current implementation uses `runWithTenantContext()` synchronously, but Express's `next()` function triggers asynchronous operations. AsyncLocalStorage context can be lost for async operations that complete after the synchronous callback returns.

```typescript
// PROBLEMATIC CODE
runWithTenantContext(context, () => {
  next();  // next() is fire-and-forget, context may be lost
});
```

**Root Cause:** Node.js `AsyncLocalStorage.run()` maintains context for the **synchronous execution** and any **async operations initiated within that synchronous scope**. However, Express middleware's `next()` doesn't return a Promise - it simply triggers the next middleware. The context is lost when:

1. Response handlers complete asynchronously after `run()` returns
2. Nested async operations start outside the initial callback scope
3. Event listeners on `res` fire after the synchronous block completes

#### Issue 2: Duplicate Cross-Tenant Validation (RESOLVED)

Previously had duplicate validation in `authenticate` middleware and `validateTenantMatch`. This has been resolved - single validation point now in `authenticate`.

#### Issue 3: LRU Cache Not True LRU (RESOLVED)

Previous implementation evicted by insertion order. Now fixed to track `lastAccessedAt` timestamps.

#### Issue 4: Duplicated Slug Patterns (RESOLVED)

`TENANT_SLUG_PATTERN` now unified in `infrastructure/tenant/index.ts`.

### 2.2 Requirements

| Requirement | Priority | Description |
|-------------|----------|-------------|
| R1 | CRITICAL | Tenant context must persist across ALL async operations in request lifecycle |
| R2 | CRITICAL | Zero context leakage between concurrent requests |
| R3 | HIGH | Support subdomain-based resolution (primary) |
| R4 | HIGH | Support header-based resolution (fallback) |
| R5 | MEDIUM | Graceful degradation when tenant not found |
| R6 | MEDIUM | Support bypass paths (health, metrics) |
| R7 | LOW | Performance overhead < 1ms per request |

---

## 3. Current Implementation Analysis

### 3.1 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        REQUEST FLOW                                  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  HTTP Request                                                        │
│       │                                                              │
│       ▼                                                              │
│  ┌─────────────┐                                                     │
│  │   Express   │                                                     │
│  │   App.ts    │                                                     │
│  └──────┬──────┘                                                     │
│         │                                                            │
│         ▼                                                            │
│  ┌─────────────────┐    ┌─────────────────┐                         │
│  │ tenantResolver  │───►│ AsyncLocalStorage│                         │
│  │   Middleware    │    │   (context.ts)   │                         │
│  └────────┬────────┘    └─────────────────┘                         │
│           │                      │                                   │
│           ▼                      │                                   │
│  ┌─────────────────┐             │                                   │
│  │  authenticate   │◄────────────┘ (reads context)                   │
│  │   Middleware    │                                                 │
│  └────────┬────────┘                                                 │
│           │                                                          │
│           ▼                                                          │
│  ┌─────────────────┐    ┌─────────────────┐                         │
│  │ Route Handlers  │───►│ getTenantPrisma │                         │
│  │   /Services     │    │    (auto-inject)│                         │
│  └─────────────────┘    └─────────────────┘                         │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 3.2 Current Files Involved

| File | Purpose | Issues |
|------|---------|--------|
| `src/infrastructure/tenant/context.ts` | AsyncLocalStorage management | ✅ Well-structured |
| `src/infrastructure/tenant/cache.ts` | Tenant lookup caching | ✅ Fixed LRU |
| `src/shared/middleware/tenantResolver.ts` | Resolve tenant from hostname | ⚠️ Context propagation issue |
| `src/infrastructure/database/tenantPrisma.ts` | Auto-inject tenantId in queries | ✅ Well-designed |
| `src/shared/middleware/auth.ts` | JWT validation + cross-tenant check | ✅ Single validation point |

### 3.3 Current tenantResolver Implementation

```typescript
// CURRENT (PROBLEMATIC)
if (tenant) {
  const context: TenantContext = {
    tenantId: tenant.id,
    tenantSlug: tenant.slug,
    tenant,
  };

  (req as any).tenantContext = context;

  runWithTenantContext(context, () => {
    new Promise<void>((resolve) => {
      res.on('finish', resolve);
      res.on('close', resolve);
      next();
    });
  });
  return;
}
```

**Problems:**
1. Creating a Promise doesn't make `runWithTenantContext` wait for it
2. The Promise resolves when response finishes, but `run()` doesn't await it
3. Context is only guaranteed for synchronous code within the callback

---

## 4. Technical Research & Best Practices

### 4.1 How AsyncLocalStorage Works

Node.js `AsyncLocalStorage` uses async_hooks under the hood to track async execution context:

```typescript
const als = new AsyncLocalStorage<Map<string, unknown>>();

// Context is propagated to:
// ✅ Callbacks scheduled within run()
// ✅ Promises created within run()
// ✅ setImmediate/setTimeout initiated within run()
// ✅ EventEmitter listeners registered within run() (mostly)
// 
// Context is NOT propagated to:
// ❌ Code executing after run() returns synchronously
// ❌ Event listeners registered before run() on external objects
```

### 4.2 express-http-context Analysis (Production-Grade Reference)

The `express-http-context` library (v2.0) uses this pattern:

```javascript
// From express-http-context/index.js
function middleware(req, res, next) {
  const asyncLocalStorage = globalThis[STORAGE_KEY];
  if (!asyncLocalStorage.getStore()) {
    asyncLocalStorage.run(new Map(), () => next());  // Simple!
  } else {
    next();
  }
}
```

**Key insight:** They simply call `next()` inside `run()`. This works because:

1. Express middleware chain is synchronously scheduled
2. All async operations (route handlers, database calls) are initiated within the `run()` callback
3. AsyncLocalStorage correctly propagates to these async operations

**Why our implementation is more complex:** We have an `async` middleware function because we need to await `getTenantBySlug()`.

### 4.3 cls-hooked Pattern for Event Emitters

For HTTP req/res objects, `cls-hooked` recommends binding emitters:

```javascript
namespace.bindEmitter(req);
namespace.bindEmitter(res);
```

However, with modern Node.js (14+), AsyncLocalStorage generally handles this correctly for most use cases.

### 4.4 Fastify Request Context Pattern

Fastify's approach registers context at the hook level:

```javascript
fastify.addHook('onRequest', (request, reply, done) => {
  asyncLocalStorage.run({}, () => done());
});
```

Key difference: Fastify's hooks are inherently async-aware.

### 4.5 Best Practice: The "Wrap Everything" Pattern

The most reliable pattern for Express + AsyncLocalStorage:

```typescript
async function tenantResolver(req, res, next) {
  const tenant = await resolveTenant(req);
  
  if (tenant) {
    const context = { tenantId: tenant.id, ... };
    
    // Wrap the ENTIRE downstream execution
    asyncLocalStorage.run(context, () => {
      next();
    });
  } else {
    next();
  }
}
```

This works because:
1. Tenant resolution happens **before** entering the context
2. `next()` is called **synchronously within** `run()`
3. All downstream middleware and handlers execute within the context scope

---

## 5. Low-Level Design (LLD)

### 5.1 Component Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      TENANT INFRASTRUCTURE MODULE                        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │                    src/infrastructure/tenant/                     │   │
│  ├──────────────────────────────────────────────────────────────────┤   │
│  │                                                                   │   │
│  │  ┌─────────────────┐   ┌─────────────────┐   ┌────────────────┐  │   │
│  │  │   context.ts    │   │    cache.ts     │   │   index.ts     │  │   │
│  │  │                 │   │                 │   │                │  │   │
│  │  │ • TenantContext │   │ • getTenantBy   │   │ • Exports all  │  │   │
│  │  │ • AsyncLocal    │   │   Slug/Id       │   │ • TENANT_SLUG  │  │   │
│  │  │   Storage       │   │ • LRU Cache     │   │   _PATTERN     │  │   │
│  │  │ • run/get       │   │ • Redis fallback│   │                │  │   │
│  │  │   WithContext   │   │                 │   │                │  │   │
│  │  └─────────────────┘   └─────────────────┘   └────────────────┘  │   │
│  │                                                                   │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │              src/shared/middleware/tenantResolver.ts              │   │
│  ├──────────────────────────────────────────────────────────────────┤   │
│  │                                                                   │   │
│  │  ┌─────────────────────────────────────────────────────────────┐ │   │
│  │  │                  tenantResolver Middleware                   │ │   │
│  │  │                                                              │ │   │
│  │  │  1. Extract hostname from request                           │ │   │
│  │  │  2. Check bypass paths                                      │ │   │
│  │  │  3. Extract tenant slug from subdomain                      │ │   │
│  │  │  4. Resolve tenant (cache → DB)                             │ │   │
│  │  │  5. Run downstream within AsyncLocalStorage context         │ │   │
│  │  │                                                              │ │   │
│  │  └─────────────────────────────────────────────────────────────┘ │   │
│  │                                                                   │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 5.2 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     REQUEST LIFECYCLE WITH TENANT CONTEXT                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────┐                                                           │
│  │ Incoming │                                                           │
│  │ Request  │                                                           │
│  └────┬─────┘                                                           │
│       │                                                                  │
│       │ Host: bright-future.edusyn.online                               │
│       │                                                                  │
│       ▼                                                                  │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    TENANT RESOLVER MIDDLEWARE                    │    │
│  │                    (OUTSIDE AsyncLocalStorage)                   │    │
│  ├─────────────────────────────────────────────────────────────────┤    │
│  │                                                                  │    │
│  │  Step 1: Check bypass paths ─────────────────────┐              │    │
│  │           /health, /ready, /metrics              │              │    │
│  │                     │                             │              │    │
│  │                     │ NOT bypass                  │ IS bypass    │    │
│  │                     ▼                             ▼              │    │
│  │  Step 2: Extract hostname ───────────────► next() (no context)  │    │
│  │           getHostname(req)                                       │    │
│  │                     │                                            │    │
│  │                     ▼                                            │    │
│  │  Step 3: Extract tenant slug                                    │    │
│  │           extractTenantSlug(hostname)                           │    │
│  │           "bright-future" ← bright-future.edusyn.online         │    │
│  │                     │                                            │    │
│  │                     ▼                                            │    │
│  │  Step 4: Resolve tenant (async)                                 │    │
│  │           await getTenantBySlug("bright-future")                │    │
│  │           ┌───────────┐     ┌─────────┐     ┌────────┐         │    │
│  │           │ Memory    │ ──► │ Redis   │ ──► │ DB     │         │    │
│  │           │ Cache     │     │ Cache   │     │ Query  │         │    │
│  │           └───────────┘     └─────────┘     └────────┘         │    │
│  │                     │                                            │    │
│  │                     ▼ tenant found                               │    │
│  │  Step 5: Fallback to X-Tenant-ID header (if no subdomain)       │    │
│  │                     │                                            │    │
│  └─────────────────────┼────────────────────────────────────────────┘    │
│                        │                                                 │
│                        ▼                                                 │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │               AsyncLocalStorage.run(context, () => {             │    │
│  │                        (INSIDE AsyncLocalStorage)                │    │
│  ├─────────────────────────────────────────────────────────────────┤    │
│  │                                                                  │    │
│  │  • req.tenantContext = context (fallback access)                │    │
│  │  • next() called SYNCHRONOUSLY                                  │    │
│  │                     │                                            │    │
│  │                     ▼                                            │    │
│  │  ┌──────────────────────────────────────────────────────────┐   │    │
│  │  │           DOWNSTREAM MIDDLEWARE CHAIN                     │   │    │
│  │  ├──────────────────────────────────────────────────────────┤   │    │
│  │  │                                                           │   │    │
│  │  │  authenticate() ◄─── getTenantContext() ✅ works          │   │    │
│  │  │       │                                                   │   │    │
│  │  │       ▼                                                   │   │    │
│  │  │  auditContextMiddleware()                                 │   │    │
│  │  │       │                                                   │   │    │
│  │  │       ▼                                                   │   │    │
│  │  │  Route Handler ◄─── getTenantPrisma() ✅ works            │   │    │
│  │  │       │                                                   │   │    │
│  │  │       ▼                                                   │   │    │
│  │  │  Service Layer ◄─── getTenantContext() ✅ works           │   │    │
│  │  │       │                                                   │   │    │
│  │  │       ▼                                                   │   │    │
│  │  │  Repository Layer ◄─ getTenantPrisma() ✅ works           │   │    │
│  │  │       │                                                   │   │    │
│  │  │       ▼                                                   │   │    │
│  │  │  Response sent                                            │   │    │
│  │  │                                                           │   │    │
│  │  └──────────────────────────────────────────────────────────┘   │    │
│  │                                                                  │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 5.3 Class/Module Specification

#### 5.3.1 TenantContext Interface

```typescript
interface TenantContext {
  /** Tenant UUID (primary key) */
  tenantId: string;
  
  /** Tenant slug (subdomain identifier, e.g., "bright-future") */
  tenantSlug: string;
  
  /** Complete tenant record from database */
  tenant: Tenant;
}
```

#### 5.3.2 Tenant Resolution Strategy

```typescript
enum TenantResolutionSource {
  SUBDOMAIN = 'subdomain',    // Primary: extracted from hostname
  HEADER = 'header',          // Fallback: X-Tenant-ID header
  NONE = 'none'               // No tenant found
}

interface TenantResolutionResult {
  tenant: Tenant | null;
  source: TenantResolutionSource;
  slug?: string;              // If resolved from subdomain
}
```

### 5.4 API Contracts

#### Public Functions

| Function | Parameters | Returns | Description |
|----------|------------|---------|-------------|
| `getTenantContext()` | - | `TenantContext \| undefined` | Get current context (safe) |
| `requireTenantContext()` | - | `TenantContext` | Get context or throw |
| `runWithTenantContext()` | `context, fn` | `T` | Execute fn within context |
| `getTenantPrisma()` | - | `ExtendedPrismaClient` | Get tenant-scoped Prisma |
| `getBypassPrisma()` | - | `PrismaClient` | Get unscoped Prisma (⚠️ use carefully) |

---

## 6. Algorithm Specification

### 6.1 Tenant Resolution Algorithm

```
ALGORITHM: ResolveTenantFromRequest
INPUT: Express Request object
OUTPUT: TenantResolutionResult

BEGIN
  // Step 1: Extract hostname
  hostname ← getHostname(request)
  
  // Step 2: Check for system domains (no tenant)
  IF hostname IN SYSTEM_DOMAINS THEN
    RETURN { tenant: null, source: NONE }
  END IF
  
  // Step 3: Extract tenant slug from subdomain
  slug ← null
  FOR EACH baseDomain IN BASE_DOMAINS DO
    IF hostname.endsWith("." + baseDomain) THEN
      subdomain ← hostname.slice(0, -(baseDomain.length + 1))
      IF TENANT_SLUG_PATTERN.test(subdomain) THEN
        slug ← subdomain
        BREAK
      END IF
    END IF
  END FOR
  
  // Step 4: Resolve from subdomain (primary)
  IF slug ≠ null THEN
    tenant ← await getTenantBySlug(slug)
    IF tenant ≠ null THEN
      RETURN { tenant, source: SUBDOMAIN, slug }
    END IF
  END IF
  
  // Step 5: Fallback to X-Tenant-ID header
  headerTenantId ← request.headers["x-tenant-id"]
  IF headerTenantId ≠ null THEN
    tenant ← await getTenantById(headerTenantId)
    IF tenant ≠ null THEN
      RETURN { tenant, source: HEADER }
    END IF
  END IF
  
  // Step 6: No tenant found
  RETURN { tenant: null, source: NONE }
END
```

### 6.2 Middleware Execution Algorithm

```
ALGORITHM: TenantResolverMiddleware
INPUT: Express (req, res, next)
OUTPUT: void (calls next() or next(error))

BEGIN
  // Step 1: Check bypass paths
  IF shouldBypassPath(req.path) THEN
    next()
    RETURN
  END IF
  
  TRY
    // Step 2: Resolve tenant (async - OUTSIDE context)
    result ← await ResolveTenantFromRequest(req)
    
    IF result.tenant ≠ null THEN
      // Step 3: Create context object
      context ← {
        tenantId: result.tenant.id,
        tenantSlug: result.tenant.slug,
        tenant: result.tenant
      }
      
      // Step 4: Attach to request (fallback for legacy code)
      req.tenantContext ← context
      
      // Step 5: Execute downstream within AsyncLocalStorage
      // CRITICAL: next() called SYNCHRONOUSLY inside run()
      tenantContextStorage.run(context, () => {
        next()
      })
    ELSE
      // Step 6: No tenant - continue without context
      next()
    END IF
    
  CATCH error
    logger.error("Tenant resolution failed", error)
    next(error)
  END TRY
END
```

### 6.3 Path Bypass Algorithm

```
ALGORITHM: ShouldBypassPath
INPUT: path (string)
OUTPUT: boolean

BEGIN
  FOR EACH bypassPath IN BYPASS_PATHS DO
    // Exact match
    IF path = bypassPath THEN
      RETURN true
    END IF
    
    // Prefix match with segment boundary
    IF path.startsWith(bypassPath) THEN
      nextChar ← path[bypassPath.length]
      IF nextChar = undefined OR nextChar = "/" OR nextChar = "?" THEN
        RETURN true
      END IF
    END IF
  END FOR
  
  RETURN false
END
```

### 6.4 Cross-Tenant Validation Algorithm (in authenticate middleware)

```
ALGORITHM: ValidateCrossTenantAccess
INPUT: authenticatedUser, tenantContext
OUTPUT: void (throws if invalid)

BEGIN
  // Skip if no tenant context (system routes)
  IF tenantContext = null THEN
    RETURN
  END IF
  
  // Validate tenant match
  IF authenticatedUser.tenantId ≠ tenantContext.tenantId THEN
    logger.warn("Cross-tenant access attempt", {
      userId: authenticatedUser.id,
      userTenantId: authenticatedUser.tenantId,
      requestTenantId: tenantContext.tenantId
    })
    
    // Throw generic error (don't leak information)
    THROW NotFoundError("Resource")
  END IF
END
```

---

## 7. Implementation Plan

### Phase 1: Fix AsyncLocalStorage Context Propagation (CRITICAL)

**Objective:** Ensure tenant context persists across ALL async operations.

**Changes Required:**

1. **Simplify `tenantResolver` middleware**
   - Remove the Promise wrapper that doesn't actually await
   - Keep tenant resolution async (outside run)
   - Call `next()` synchronously inside `run()`

2. **Verify context availability**
   - Add debug logging to confirm context in downstream middleware
   - Test with concurrent requests

**Implementation:**

```typescript
// src/shared/middleware/tenantResolver.ts

export async function tenantResolver(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  // Check bypass paths (unchanged)
  if (shouldBypassPath(req.path)) {
    return next();
  }

  try {
    // Resolve tenant BEFORE entering AsyncLocalStorage context
    // This is async, so it happens outside the run() scope
    const tenant = await resolveTenant(req);

    if (tenant) {
      const context: TenantContext = {
        tenantId: tenant.id,
        tenantSlug: tenant.slug,
        tenant,
      };

      // Attach to request for legacy access pattern
      (req as any).tenantContext = context;

      // CRITICAL: Call next() SYNCHRONOUSLY within run()
      // This ensures all downstream middleware and handlers
      // execute within the AsyncLocalStorage context
      tenantContextStorage.run(context, () => {
        next();
      });
    } else {
      // No tenant found - continue without context
      next();
    }
  } catch (error) {
    logger.error('Error in tenant resolver:', error);
    next(error);
  }
}
```

### Phase 2: Consolidate Tenant Resolution Logic

**Objective:** Extract tenant resolution into a clean, testable function.

**Implementation:**

```typescript
// src/shared/middleware/tenantResolver.ts

interface TenantResolutionResult {
  tenant: Tenant | null;
  source: 'subdomain' | 'header' | 'none';
  slug?: string;
}

async function resolveTenant(req: Request): Promise<Tenant | null> {
  const hostname = getHostname(req);
  const slug = extractTenantSlug(hostname);

  // Primary: subdomain resolution
  if (slug) {
    const tenant = await getTenantBySlug(slug);
    if (tenant) {
      logger.debug(`Tenant resolved from subdomain: ${slug}`);
      return tenant;
    }
    logger.warn(`Tenant not found for subdomain: ${slug}`);
  }

  // Fallback: X-Tenant-ID header
  const headerTenantId = req.headers['x-tenant-id'] as string;
  if (headerTenantId) {
    const tenant = await getTenantById(headerTenantId);
    if (tenant) {
      logger.debug(`Tenant resolved from header: ${tenant.slug}`);
      return tenant;
    }
  }

  return null;
}
```

### Phase 3: Add Comprehensive Logging

**Objective:** Enable debugging and monitoring of tenant resolution.

```typescript
// Add structured logging for all resolution paths
logger.debug('Tenant resolution', {
  hostname,
  slug,
  source: tenant ? 'subdomain' : headerTenantId ? 'header' : 'none',
  tenantId: tenant?.id,
  path: req.path,
  requestId: req.headers['x-request-id'],
});
```

### Phase 4: Update context.ts for Clarity

**Objective:** Ensure context module is well-documented and exports are clean.

```typescript
// src/infrastructure/tenant/context.ts

import { AsyncLocalStorage } from 'async_hooks';
import { Tenant } from '@prisma/client';

export interface TenantContext {
  tenantId: string;
  tenantSlug: string;
  tenant: Tenant;
}

/**
 * AsyncLocalStorage instance for tenant context.
 * 
 * IMPORTANT: This storage maintains context across async operations
 * ONLY when those operations are initiated within a run() callback.
 * Always call next() synchronously inside run().
 */
export const tenantContextStorage = new AsyncLocalStorage<TenantContext>();

// ... rest of exports
```

---

## 8. Edge Cases & Error Handling

### 8.1 Edge Cases Matrix

| # | Scenario | Expected Behavior | Handling |
|---|----------|-------------------|----------|
| 1 | No subdomain (edusyn.online) | Check header fallback | Continue without context if no header |
| 2 | Invalid subdomain format (--invalid) | Skip subdomain resolution | Fall back to header |
| 3 | Subdomain exists but tenant inactive | Tenant not found | Return 404 or continue without context |
| 4 | Multiple proxies (comma-separated X-Forwarded-Host) | Take first valid host | Split and use first |
| 5 | Spoofed X-Forwarded-Host | Validate against known domains | Reject unknown domains |
| 6 | User's tenant ≠ resolved tenant | Security violation | Return 404 (don't leak info) |
| 7 | Tenant deleted mid-request | Queries fail gracefully | Handle NotFoundError |
| 8 | Redis cache unavailable | Use memory cache | Graceful fallback |
| 9 | Database unavailable | Request fails | Return 503 Service Unavailable |
| 10 | Bypass path with query string (/health?debug=1) | Should bypass | Check path before query |

### 8.2 Error Handling Strategy

```typescript
// Custom error types
class TenantNotFoundError extends NotFoundError {
  constructor(identifier: string) {
    super(`Tenant not found: ${identifier}`);
    this.name = 'TenantNotFoundError';
  }
}

class TenantInactiveError extends ForbiddenError {
  constructor() {
    super('Tenant is inactive');
    this.name = 'TenantInactiveError';
  }
}

// In middleware
try {
  const tenant = await resolveTenant(req);
  // ...
} catch (error) {
  if (error instanceof TenantNotFoundError) {
    // Log and continue without context (for routes that don't require tenant)
    logger.warn('Tenant not found', { path: req.path });
    return next();
  }
  
  // Unexpected errors
  logger.error('Tenant resolution error', error);
  return next(error);
}
```

---

## 9. Testing Strategy

### 9.1 Unit Tests

```typescript
describe('extractTenantSlug', () => {
  it('extracts slug from subdomain', () => {
    expect(extractTenantSlug('bright-future.edusyn.online')).toBe('bright-future');
  });
  
  it('returns null for base domain', () => {
    expect(extractTenantSlug('edusyn.online')).toBeNull();
  });
  
  it('rejects invalid subdomain format', () => {
    expect(extractTenantSlug('--invalid.edusyn.online')).toBeNull();
  });
  
  it('handles localhost with port', () => {
    expect(extractTenantSlug('tenant.localhost:3001')).toBe('tenant');
  });
});
```

### 9.2 Integration Tests

```typescript
describe('tenantResolver middleware', () => {
  it('sets context for subdomain request', async () => {
    const app = express();
    app.use(tenantResolver);
    app.get('/test', (req, res) => {
      const ctx = getTenantContext();
      res.json({ tenantId: ctx?.tenantId });
    });
    
    const response = await request(app)
      .get('/test')
      .set('Host', 'bright-future.edusyn.online');
    
    expect(response.body.tenantId).toBe('tenant-uuid-here');
  });
  
  it('maintains context across async operations', async () => {
    // Test that context survives setTimeout, database calls, etc.
  });
  
  it('isolates context between concurrent requests', async () => {
    // Make two concurrent requests with different tenants
    // Verify each gets correct context
  });
});
```

### 9.3 Load Testing

```yaml
# k6 load test
scenarios:
  concurrent_tenants:
    executor: 'constant-vus'
    vus: 100
    duration: '1m'
    
checks:
  - correct_tenant_in_response
  - no_context_leakage
  - latency_p95_under_100ms
```

---

## 10. Migration Strategy

### 10.1 Backward Compatibility

- **Header fallback:** Continue supporting `X-Tenant-ID` header
- **req.tenantContext:** Keep attaching context to request object
- **Existing services:** No changes required if using `getTenantPrisma()`

### 10.2 Rollout Plan

1. **Phase 1 (Day 1-2):** Deploy fixed middleware to staging
2. **Phase 2 (Day 3-4):** Monitor staging, run integration tests
3. **Phase 3 (Day 5):** Deploy to production with feature flag
4. **Phase 4 (Day 6-7):** Gradual rollout, monitor errors
5. **Phase 5 (Day 8+):** Full rollout, deprecate header-only mode

### 10.3 Rollback Plan

If issues detected:
1. Revert to previous middleware implementation
2. Header-based resolution continues working
3. No data migration required

---

## Appendix A: Configuration Constants

```typescript
// System domains that don't use tenant resolution
const SYSTEM_DOMAINS = [
  'api.edusyn.online',
  'admin.edusyn.online',
];

// Paths that bypass tenant resolution
const BYPASS_PATHS = [
  '/health',
  '/ready', 
  '/metrics',
  '/api/v1/health',
];

// Base domains for subdomain extraction
const BASE_DOMAINS = [
  'edusyn.online',    // Production
  'lvh.me',           // Development (resolves to 127.0.0.1)
  'localhost',        // Local development
  '127.0.0.1',        // Direct IP
];

// Shared pattern for tenant slug validation
const TENANT_SLUG_PATTERN = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
```

---

## Appendix B: References

1. [Node.js AsyncLocalStorage Documentation](https://nodejs.org/api/async_context.html)
2. [express-http-context v2.0](https://github.com/skonves/express-http-context)
3. [cls-hooked](https://github.com/jeff-lewis/cls-hooked)
4. [fastify-request-context](https://github.com/fastify/fastify-request-context)

---

## Appendix C: Bug Investigation - "coaching-demo vs vinita" Issue

### C.1 Problem Statement

**Reported Issue:** "Fixing vinita broke coaching-demo" - authentication issues between tenants where fixing one tenant's login would break another.

### C.2 Investigation Findings

#### Finding 1: Frontend Health Check Bypasses Tenant Validation

**Location:** `frontend/src/lib/tenant-validation.ts` lines 100-130

```typescript
// CURRENT (BROKEN)
const response = await fetch('/api/v1/health', { ... });
if (response.ok) return true; // Always returns 200!
```

**Problem:** `/api/v1/health` is in `BYPASS_PATHS`, so it returns 200 OK for ANY subdomain, including invalid ones.

**Impact:** Users on `abcd.edusyn.online` (non-existent tenant) see the login page instead of a 404.

#### Finding 2: Graceful Failure Returns True

**Location:** `frontend/src/lib/tenant-validation.ts` lines 135-143

```typescript
catch (error) {
  return true; // ← Network error = assume tenant exists
}
```

**Impact:** Network timeouts or errors cause invalid tenants to pass validation.

#### Finding 3: Backend Allows Subdomain Requests Without Tenant

**Location:** `backend/src/shared/middleware/tenantResolver.ts` lines 302-307

```typescript
// No tenant found - continue without context
next(); // ← Should return 404 if subdomain was provided but tenant not found
```

**Impact:** Requests to `abcd.edusyn.online/api/v1/auth/login` proceed without tenant context, eventually failing at auth controller with confusing error.

### C.3 Root Cause Analysis

The bug is NOT in AsyncLocalStorage propagation (that works correctly). The bug is in **tenant validation timing**:

1. **Frontend validates too late and too leniently** - uses health endpoint that bypasses tenant check
2. **Backend doesn't enforce tenant existence** - continues without context for invalid subdomains

### C.4 User Journey Comparison

| Step | Valid Tenant (coaching-demo) | Invalid Tenant (abcd) |
|------|------------------------------|----------------------|
| 1. URL entered | coaching-demo.edusyn.online | abcd.edusyn.online |
| 2. Frontend validation | fetch('/health') → 200 ✅ | fetch('/health') → 200 ✅ (WRONG!) |
| 3. Show login? | Yes ✅ | Yes ❌ (should show 404) |
| 4. Submit login | POST /auth/login | POST /auth/login |
| 5. tenantResolver | slug="coaching-demo" → tenant found | slug="abcd" → null |
| 6. Auth controller | tenantId from context ✅ | tenantId=undefined ❌ |
| 7. Result | Login success | "Unable to determine tenant" error |

### C.5 Proposed Fixes

#### Fix 1: Add Tenant Validation Endpoint

```typescript
// NEW: GET /api/v1/tenant/validate
router.get('/validate', (req, res) => {
  const context = getTenantContext();
  if (!context?.tenant) {
    return res.status(404).json({ error: 'TENANT_NOT_FOUND' });
  }
  return res.json({ slug: context.tenant.slug, name: context.tenant.name });
});
```

#### Fix 2: Strict Mode in tenantResolver

```typescript
// When subdomain provided but tenant not found = 404
if (!tenant && tenantSlug) {
  return res.status(404).json({
    success: false,
    error: { code: 'TENANT_NOT_FOUND' }
  });
}
```

#### Fix 3: Update Frontend Validation

```typescript
// Use dedicated endpoint that checks tenant
const response = await fetch('/api/v1/tenant/validate', { ... });
if (response.status === 404) {
  return { exists: false };
}
```

### C.6 Database State Verification

Ran verification script `scripts/check-tenant-users.ts`:

| Tenant | Slug | Users | Status |
|--------|------|-------|--------|
| Bright Future Coaching | coaching-demo | 7 | ✅ Active |
| Vinita Tuition | vinita | 1 | ✅ Active |

**Conclusion:** Both tenants exist in DB with correct users. Issue is in validation flow, not data.

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-01-15 | Architect | Initial implementation |
| 2.0 | 2026-01-16 | Architect | Added LLD, fixed context propagation |
| 2.1 | 2026-01-XX | Architect | Added Appendix C: Bug investigation findings |
