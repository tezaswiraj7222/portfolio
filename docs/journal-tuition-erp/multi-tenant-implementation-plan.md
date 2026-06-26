# Multi-Tenant Architecture: Implementation Plan

> **Document Type**: Technical Implementation Plan  
> **Version**: 1.0.0  
> **Created**: February 3, 2026  
> **Author**: Architecture Team  
> **Status**: Ready for Implementation  
> **Estimated Effort**: 5-7 days  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Current State Assessment](#2-current-state-assessment)
3. [Gap Analysis](#3-gap-analysis)
4. [Technical Design](#4-technical-design)
5. [Implementation Phases](#5-implementation-phases)
6. [Code Specifications](#6-code-specifications)
7. [Testing Strategy](#7-testing-strategy)
8. [Rollout Plan](#8-rollout-plan)
9. [Risk Mitigation](#9-risk-mitigation)
10. [Success Metrics](#10-success-metrics)

---

## 1. Executive Summary

### 1.1 Problem Statement

The current multi-tenant implementation has critical gaps in tenant validation that cause:
- Invalid tenant subdomains (`abcd.edusyn.online`) showing login pages instead of 404
- Authentication confusion between tenants ("fixing vinita broke coaching-demo")
- Poor user experience for mistyped or non-existent organization URLs

### 1.2 Root Cause

The issue is **NOT** in AsyncLocalStorage context propagation (which works correctly). The issue is in **tenant validation timing**:

1. Frontend uses `/api/v1/health` endpoint for validation, which bypasses tenant checks
2. Backend continues processing when subdomain is provided but tenant not found
3. No explicit "tenant not found" handler exists

### 1.3 Solution Overview

Implement industry-standard tenant validation following patterns from Finbuckle (.NET), Django-Tenants, Laravel Multitenancy, and Vercel Platforms:

1. **Backend**: Add strict tenant validation with explicit 404 for invalid subdomains
2. **Frontend**: Replace health-check validation with dedicated tenant validation endpoint
3. **UX**: Show proper 404/redirect for invalid tenants instead of login page

### 1.4 Success Criteria

| Metric | Current | Target |
|--------|---------|--------|
| Invalid tenant shows login page | Yes ❌ | No ✅ |
| Invalid tenant returns 404 | No | Yes |
| Cross-tenant interference | Possible | Impossible |
| Tenant validation endpoint | None | `/api/v1/tenant/validate` |
| Frontend handles invalid tenant | No | Redirect to main domain |

---

## 2. Current State Assessment

### 2.1 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         CURRENT ARCHITECTURE                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  User Request: coaching-demo.edusyn.online                               │
│         │                                                                │
│         ▼                                                                │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    FRONTEND (Next.js)                            │    │
│  │  ┌─────────────────────────────────────────────────────────┐    │    │
│  │  │  TenantValidator Component                               │    │    │
│  │  │    └─► validateTenantExists()                            │    │    │
│  │  │         └─► fetch('/api/v1/health') ◄─── PROBLEM!        │    │    │
│  │  │              Returns 200 for ALL subdomains              │    │    │
│  │  └─────────────────────────────────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│         │                                                                │
│         ▼                                                                │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    BACKEND (Express)                             │    │
│  │  ┌─────────────────────────────────────────────────────────┐    │    │
│  │  │  tenantResolver Middleware                               │    │    │
│  │  │    └─► extractTenantSlug(hostname)                       │    │    │
│  │  │         └─► getTenantBySlug(slug)                        │    │    │
│  │  │              └─► if (!tenant) next() ◄─── PROBLEM!       │    │    │
│  │  │                   Continues without tenant context        │    │    │
│  │  └─────────────────────────────────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Component Inventory

| Component | File | Status | Issue |
|-----------|------|--------|-------|
| Tenant Resolver | `src/shared/middleware/tenantResolver.ts` | ⚠️ | No 404 for invalid subdomain |
| Tenant Context | `src/infrastructure/tenant/context.ts` | ✅ | Working correctly |
| Tenant Cache | `src/infrastructure/tenant/cache.ts` | ✅ | LRU + Redis working |
| Tenant Prisma | `src/infrastructure/database/tenantPrisma.ts` | ✅ | Auto-inject working |
| Auth Middleware | `src/shared/middleware/auth.ts` | ✅ | Cross-tenant check working |
| Auth Controller | `src/domains/auth/controllers/index.ts` | ⚠️ | Header fallback risky |
| Frontend Validator | `src/lib/tenant-validation.ts` | ❌ | Uses wrong endpoint |
| Tenant Validator | `src/components/shared/tenant-validator.tsx` | ⚠️ | No invalid state handling |

### 2.3 Request Flow Analysis

```
CURRENT FLOW (Invalid Tenant: abcd.edusyn.online)
─────────────────────────────────────────────────

Step 1: DNS resolves *.edusyn.online → Caddy
Step 2: Caddy proxies to Frontend
Step 3: Frontend TenantValidator calls /api/v1/health
Step 4: /health is in BYPASS_PATHS → returns 200 ✓
Step 5: Frontend thinks tenant exists → shows login page ❌
Step 6: User submits credentials
Step 7: Backend tenantResolver: slug="abcd", tenant=null
Step 8: tenantResolver calls next() without context ❌
Step 9: Auth controller: tenantId=undefined
Step 10: Auth controller throws ValidationError ❌
Step 11: User sees confusing error message

DESIRED FLOW (Invalid Tenant: abcd.edusyn.online)
─────────────────────────────────────────────────

Step 1: DNS resolves *.edusyn.online → Caddy
Step 2: Caddy proxies to Frontend
Step 3: Frontend TenantValidator calls /api/v1/tenant/validate
Step 4: Backend tenantResolver: slug="abcd", tenant=null
Step 5: Backend returns 404 { code: 'TENANT_NOT_FOUND' } ✓
Step 6: Frontend receives 404 → redirects to edusyn.online ✓
Step 7: User sees "Organization not found" message ✓
```

---

## 3. Gap Analysis

### 3.1 Critical Gaps

| ID | Gap | Severity | Component | Industry Reference |
|----|-----|----------|-----------|-------------------|
| G1 | No tenant validation endpoint | Critical | Backend | Finbuckle, Laravel |
| G2 | Frontend uses /health for validation | Critical | Frontend | All frameworks |
| G3 | Missing 404 for invalid subdomain | Critical | Backend | Django, Finbuckle |
| G4 | No "tenant not found" handler | Critical | Backend | All frameworks |
| G5 | Graceful failure returns true | High | Frontend | Vercel Platforms |

### 3.2 Enhancement Opportunities

| ID | Enhancement | Priority | Benefit |
|----|-------------|----------|---------|
| E1 | Tenant branding in login page | Medium | Better UX |
| E2 | Cache invalidation webhook | Medium | Data consistency |
| E3 | Tenant health dashboard | Low | Monitoring |
| E4 | Rate limiting per tenant | Medium | Resource protection |
| E5 | Tenant-specific error pages | Low | Branding |

### 3.3 Technical Debt

| ID | Debt | Risk | Remediation |
|----|------|------|-------------|
| D1 | X-Tenant-ID header fallback in auth | Medium | Remove after migration |
| D2 | Duplicate BASE_DOMAINS arrays | Low | Centralize in shared config |
| D3 | No cache versioning | Medium | Add version prefix |

---

## 4. Technical Design

### 4.1 Solution Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         TARGET ARCHITECTURE                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  User Request: coaching-demo.edusyn.online                               │
│         │                                                                │
│         ▼                                                                │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    FRONTEND (Next.js)                            │    │
│  │  ┌─────────────────────────────────────────────────────────┐    │    │
│  │  │  TenantValidator Component                               │    │    │
│  │  │    └─► validateTenantExists()                            │    │    │
│  │  │         └─► fetch('/api/v1/tenant/validate') ◄── NEW     │    │    │
│  │  │              │                                           │    │    │
│  │  │              ├─► 200: Tenant exists → show login         │    │    │
│  │  │              └─► 404: Invalid → redirect to main         │    │    │
│  │  └─────────────────────────────────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│         │                                                                │
│         ▼                                                                │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    BACKEND (Express)                             │    │
│  │  ┌─────────────────────────────────────────────────────────┐    │    │
│  │  │  tenantResolver Middleware (ENHANCED)                    │    │    │
│  │  │    └─► extractTenantSlug(hostname)                       │    │    │
│  │  │         └─► getTenantBySlug(slug)                        │    │    │
│  │  │              │                                           │    │    │
│  │  │              ├─► tenant exists: runWithTenantContext()   │    │    │
│  │  │              └─► subdomain but no tenant: 404 ◄── NEW    │    │    │
│  │  └─────────────────────────────────────────────────────────┘    │    │
│  │                                                                  │    │
│  │  ┌─────────────────────────────────────────────────────────┐    │    │
│  │  │  Tenant Domain (NEW)                                     │    │    │
│  │  │    └─► GET /api/v1/tenant/validate                       │    │    │
│  │  │         └─► Returns tenant info or 404                   │    │    │
│  │  └─────────────────────────────────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 4.2 API Contract

#### GET /api/v1/tenant/validate

**Purpose**: Validate current subdomain corresponds to an active tenant.

**Request**:
```http
GET /api/v1/tenant/validate HTTP/1.1
Host: coaching-demo.edusyn.online
```

**Response (200 - Valid Tenant)**:
```json
{
  "success": true,
  "data": {
    "slug": "coaching-demo",
    "name": "Bright Future Coaching",
    "branding": {
      "logo": "https://...",
      "primaryColor": "#3B82F6"
    }
  }
}
```

**Response (404 - Invalid Tenant)**:
```json
{
  "success": false,
  "error": {
    "code": "TENANT_NOT_FOUND",
    "message": "Organization not found. Please check your URL or contact support."
  }
}
```

**Response (400 - No Subdomain)**:
```json
{
  "success": false,
  "error": {
    "code": "NO_TENANT_SUBDOMAIN",
    "message": "Please access via your organization's subdomain."
  }
}
```

### 4.3 Error Handling Strategy

```typescript
// Tenant resolution error types
enum TenantErrorCode {
  TENANT_NOT_FOUND = 'TENANT_NOT_FOUND',         // Subdomain exists but no tenant
  TENANT_INACTIVE = 'TENANT_INACTIVE',           // Tenant exists but inactive
  TENANT_DELETED = 'TENANT_DELETED',             // Soft-deleted tenant
  NO_TENANT_SUBDOMAIN = 'NO_TENANT_SUBDOMAIN',   // No subdomain in request
  INVALID_SUBDOMAIN_FORMAT = 'INVALID_SUBDOMAIN_FORMAT', // Malformed subdomain
}

// HTTP status mapping
const ErrorStatusMap = {
  [TenantErrorCode.TENANT_NOT_FOUND]: 404,
  [TenantErrorCode.TENANT_INACTIVE]: 403,
  [TenantErrorCode.TENANT_DELETED]: 404,
  [TenantErrorCode.NO_TENANT_SUBDOMAIN]: 400,
  [TenantErrorCode.INVALID_SUBDOMAIN_FORMAT]: 400,
};
```

### 4.4 Caching Strategy

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        CACHE ARCHITECTURE                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  getTenantBySlug("coaching-demo")                                        │
│         │                                                                │
│         ▼                                                                │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │  Layer 1: Memory Cache (LRU)                                     │    │
│  │  • TTL: 5 minutes                                                │    │
│  │  • Max entries: 100                                              │    │
│  │  • Eviction: LRU with lastAccessedAt tracking                    │    │
│  │  • Key format: tenant:slug:v2:coaching-demo                      │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│         │ Miss                                                           │
│         ▼                                                                │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │  Layer 2: Redis Cache (Distributed)                              │    │
│  │  • TTL: 30 minutes                                               │    │
│  │  • Key format: tenant:slug:v2:coaching-demo                      │    │
│  │  • Serialization: JSON                                           │    │
│  │  • Fallback: Memory-only if Redis unavailable                    │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│         │ Miss                                                           │
│         ▼                                                                │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │  Layer 3: PostgreSQL                                             │    │
│  │  • Query: SELECT * FROM "Tenant" WHERE slug = ? AND isActive     │    │
│  │  • Index: UNIQUE on slug                                         │    │
│  │  • Filter: isActive = true AND deletedAt IS NULL                 │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│         │                                                                │
│         ▼                                                                │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │  Cache Invalidation Triggers                                     │    │
│  │  • Tenant update: Clear slug + id keys                           │    │
│  │  • Tenant delete: Clear all related keys                         │    │
│  │  • Slug rename: Clear old + new slug keys                        │    │
│  │  • Manual: POST /api/v1/admin/cache/invalidate                   │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Implementation Phases

### 5.1 Phase Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        IMPLEMENTATION TIMELINE                           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Phase 1: Backend Core (Day 1-2)                                        │
│  ├── Create tenant domain module                                        │
│  ├── Add /tenant/validate endpoint                                      │
│  ├── Enhance tenantResolver with strict mode                            │
│  └── Add tenant error types                                             │
│                                                                          │
│  Phase 2: Frontend Updates (Day 2-3)                                    │
│  ├── Update validateTenantExists() to use new endpoint                  │
│  ├── Handle 404 response with redirect                                  │
│  ├── Create TenantNotFound page                                         │
│  └── Update TenantValidator component                                   │
│                                                                          │
│  Phase 3: Cache & Reliability (Day 3-4)                                 │
│  ├── Add cache version prefix                                           │
│  ├── Implement explicit cache invalidation                              │
│  ├── Add cache monitoring metrics                                       │
│  └── Add tenant resolution logging                                      │
│                                                                          │
│  Phase 4: Testing & Validation (Day 4-5)                                │
│  ├── Unit tests for tenant validation                                   │
│  ├── Integration tests for API endpoints                                │
│  ├── E2E tests for user journeys                                        │
│  └── Load testing for cache performance                                 │
│                                                                          │
│  Phase 5: Rollout & Monitoring (Day 5-7)                                │
│  ├── Deploy to staging                                                  │
│  ├── Run verification tests                                             │
│  ├── Deploy to production                                               │
│  └── Monitor error rates and user feedback                              │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 5.2 Phase 1: Backend Core

#### Task 1.1: Create Tenant Domain Module

**Files to Create**:
- `src/domains/tenant/index.ts`
- `src/domains/tenant/routes.ts`
- `src/domains/tenant/controllers/index.ts`
- `src/domains/tenant/services/index.ts`

**Acceptance Criteria**:
- [ ] Tenant routes mounted at `/api/v1/tenant`
- [ ] Validate endpoint returns tenant info for valid subdomain
- [ ] Validate endpoint returns 404 for invalid subdomain
- [ ] Tenant branding included in response (logo, name)

#### Task 1.2: Enhance Tenant Resolver

**File to Modify**: `src/shared/middleware/tenantResolver.ts`

**Changes**:
```typescript
// BEFORE (line ~302)
if (!tenant) {
  next();  // Continues without tenant
  return;
}

// AFTER
if (!tenant && tenantSlug) {
  // Subdomain provided but tenant not found = definitive 404
  return res.status(404).json({
    success: false,
    error: {
      code: 'TENANT_NOT_FOUND',
      message: 'Organization not found. Please check your URL.'
    }
  });
}

// No subdomain (main domain) - continue without tenant
if (!tenant) {
  next();
  return;
}
```

**Acceptance Criteria**:
- [ ] `coaching-demo.edusyn.online` with valid tenant → continues
- [ ] `abcd.edusyn.online` with invalid tenant → 404
- [ ] `edusyn.online` (main domain) → continues without tenant

#### Task 1.3: Add Tenant Error Types

**File to Create**: `src/domains/tenant/errors.ts`

**Acceptance Criteria**:
- [ ] TenantNotFoundError class created
- [ ] TenantInactiveError class created
- [ ] Error handler updated to handle tenant errors

### 5.3 Phase 2: Frontend Updates

#### Task 2.1: Update Tenant Validation Library

**File to Modify**: `src/lib/tenant-validation.ts`

**Changes**:
```typescript
// BEFORE
const response = await fetch('/api/v1/health', { ... });
if (response.ok) return true;

// AFTER
interface TenantValidationResult {
  exists: boolean;
  tenant?: {
    slug: string;
    name: string;
    branding?: {
      logo?: string;
      primaryColor?: string;
    };
  };
  error?: {
    code: string;
    message: string;
  };
}

export async function validateTenantExists(): Promise<TenantValidationResult> {
  const tenantSlug = extractTenantSlug();
  
  if (!tenantSlug) {
    return { exists: true }; // Main domain
  }
  
  try {
    const response = await fetch('/api/v1/tenant/validate', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
    });
    
    if (response.ok) {
      const data = await response.json();
      return { exists: true, tenant: data.data };
    }
    
    if (response.status === 404) {
      const data = await response.json();
      return { exists: false, error: data.error };
    }
    
    // Other errors - be conservative
    return { exists: true };
  } catch (error) {
    console.warn('Tenant validation failed:', error);
    return { exists: true }; // Allow on network error
  }
}
```

**Acceptance Criteria**:
- [ ] Uses `/api/v1/tenant/validate` endpoint
- [ ] Returns tenant branding info for valid tenants
- [ ] Returns `exists: false` for 404 responses
- [ ] Handles network errors gracefully

#### Task 2.2: Update TenantValidator Component

**File to Modify**: `src/components/shared/tenant-validator.tsx`

**Acceptance Criteria**:
- [ ] Shows loading spinner during validation
- [ ] Redirects to main domain on invalid tenant
- [ ] Passes tenant info to children via context
- [ ] Handles timeout gracefully (3 second max)

#### Task 2.3: Create Tenant Not Found Page

**File to Create**: `src/app/tenant-not-found/page.tsx`

**Acceptance Criteria**:
- [ ] Shows "Organization not found" message
- [ ] Explains possible causes (typo, deleted, etc.)
- [ ] Provides link to main domain
- [ ] Provides contact support option

### 5.4 Phase 3: Cache & Reliability

#### Task 3.1: Add Cache Version Prefix

**File to Modify**: `src/infrastructure/tenant/cache.ts`

**Changes**:
```typescript
// Add version to prevent stale cache after schema changes
const CACHE_VERSION = 'v2';

function buildTenantCacheKey(type: 'slug' | 'id', value: string): string {
  return `tenant:${type}:${CACHE_VERSION}:${value}`;
}
```

**Acceptance Criteria**:
- [ ] All cache keys include version prefix
- [ ] Old cache entries automatically expire
- [ ] Version bump clears stale data

#### Task 3.2: Implement Cache Invalidation

**File to Modify**: `src/infrastructure/tenant/cache.ts`

**New Function**:
```typescript
export async function invalidateTenantCache(tenantId: string, slug: string): Promise<void> {
  // Clear memory cache
  memoryCache.delete(buildTenantCacheKey('slug', slug));
  memoryCache.delete(buildTenantCacheKey('id', tenantId));
  
  // Clear Redis cache
  if (redis) {
    await redis.del(buildTenantCacheKey('slug', slug));
    await redis.del(buildTenantCacheKey('id', tenantId));
  }
  
  logger.info('Tenant cache invalidated', { tenantId, slug });
}
```

**Acceptance Criteria**:
- [ ] Function clears both memory and Redis cache
- [ ] Called on tenant update/delete
- [ ] Logged for debugging

#### Task 3.3: Add Monitoring Metrics

**Metrics to Track**:
- `tenant_cache_hit_total` - Cache hits by layer (memory/redis/db)
- `tenant_cache_miss_total` - Cache misses
- `tenant_resolution_duration_seconds` - Time to resolve tenant
- `tenant_not_found_total` - Invalid tenant requests
- `tenant_validation_requests_total` - Validation endpoint calls

### 5.5 Phase 4: Testing & Validation

#### Task 4.1: Unit Tests

**Test Cases for `extractTenantSlug()`**:
```typescript
describe('extractTenantSlug', () => {
  it('extracts slug from production domain', () => {
    expect(extractTenantSlug('coaching-demo.edusyn.online')).toBe('coaching-demo');
  });
  
  it('extracts slug from dev domain', () => {
    expect(extractTenantSlug('test.dev.edusyn.online')).toBe('test');
  });
  
  it('returns null for main domain', () => {
    expect(extractTenantSlug('edusyn.online')).toBeNull();
  });
  
  it('returns null for invalid format', () => {
    expect(extractTenantSlug('123.edusyn.online')).toBeNull();
  });
  
  it('handles localhost', () => {
    expect(extractTenantSlug('tenant.localhost')).toBe('tenant');
  });
});
```

**Test Cases for `validateTenantExists()`**:
```typescript
describe('validateTenantExists', () => {
  it('returns exists:true for valid tenant', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: () => ({ data: { slug: 'test' } }) });
    const result = await validateTenantExists();
    expect(result.exists).toBe(true);
    expect(result.tenant?.slug).toBe('test');
  });
  
  it('returns exists:false for 404', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 404, json: () => ({ error: { code: 'TENANT_NOT_FOUND' } }) });
    const result = await validateTenantExists();
    expect(result.exists).toBe(false);
  });
  
  it('returns exists:true on network error', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'));
    const result = await validateTenantExists();
    expect(result.exists).toBe(true); // Graceful fallback
  });
});
```

#### Task 4.2: Integration Tests

**Test Cases for `/api/v1/tenant/validate`**:
```typescript
describe('GET /api/v1/tenant/validate', () => {
  it('returns 200 with tenant info for valid subdomain', async () => {
    const response = await request(app)
      .get('/api/v1/tenant/validate')
      .set('Host', 'coaching-demo.edusyn.online');
    
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.slug).toBe('coaching-demo');
  });
  
  it('returns 404 for invalid subdomain', async () => {
    const response = await request(app)
      .get('/api/v1/tenant/validate')
      .set('Host', 'nonexistent.edusyn.online');
    
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('TENANT_NOT_FOUND');
  });
  
  it('returns 400 for main domain', async () => {
    const response = await request(app)
      .get('/api/v1/tenant/validate')
      .set('Host', 'edusyn.online');
    
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('NO_TENANT_SUBDOMAIN');
  });
});
```

#### Task 4.3: E2E Tests

**User Journey Tests**:

| Test | Steps | Expected |
|------|-------|----------|
| Valid tenant login | 1. Navigate to coaching-demo.edusyn.online<br>2. Enter credentials<br>3. Submit | Dashboard shown |
| Invalid tenant redirect | 1. Navigate to abcd.edusyn.online | Redirect to edusyn.online with error |
| Cross-tenant block | 1. Login to coaching-demo<br>2. Navigate to vinita.edusyn.online | Redirect to login |
| Main domain | 1. Navigate to edusyn.online | Marketing home page |

### 5.6 Phase 5: Rollout & Monitoring

#### Task 5.1: Staging Deployment

**Verification Checklist**:
- [ ] All unit tests pass
- [ ] All integration tests pass
- [ ] Manual test: valid tenant login
- [ ] Manual test: invalid tenant redirect
- [ ] Manual test: cross-tenant blocked
- [ ] Cache hit/miss metrics working
- [ ] Error tracking in Sentry

#### Task 5.2: Production Deployment

**Rollout Strategy**:
1. Deploy backend changes (backwards compatible)
2. Verify tenant/validate endpoint working
3. Deploy frontend changes
4. Monitor error rates for 1 hour
5. Full rollout

**Rollback Trigger**:
- Error rate > 5% increase
- Tenant validation failures > 10%
- User complaints about login issues

---

## 6. Code Specifications

### 6.1 Backend: Tenant Domain Module

```typescript
// src/domains/tenant/routes.ts
import { Router } from 'express';
import { tenantController } from './controllers';

const router = Router();

/**
 * @route   GET /api/v1/tenant/validate
 * @desc    Validate current subdomain's tenant exists
 * @access  Public (but requires subdomain)
 */
router.get('/validate', tenantController.validate);

/**
 * @route   GET /api/v1/tenant/info
 * @desc    Get current tenant's public info (for branding)
 * @access  Public (but requires subdomain)
 */
router.get('/info', tenantController.getInfo);

export default router;
```

```typescript
// src/domains/tenant/controllers/index.ts
import { Request, Response, NextFunction } from 'express';
import { getTenantContext } from '../../../infrastructure/tenant';
import { successResponse } from '../../../shared/utils/response';
import { TenantNotFoundError, NoTenantSubdomainError } from '../errors';

export class TenantController {
  async validate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const context = getTenantContext();
      
      // Check if we have tenant context
      if (!context?.tenant) {
        // Check if subdomain was attempted
        const hostname = req.headers['x-forwarded-host'] as string || req.hostname;
        const hasSubdomain = !['edusyn.online', 'dev.edusyn.online', 'localhost'].includes(hostname);
        
        if (hasSubdomain) {
          throw new TenantNotFoundError('Organization not found. Please check your URL.');
        } else {
          throw new NoTenantSubdomainError('Please access via your organization subdomain.');
        }
      }
      
      successResponse(res, {
        slug: context.tenant.slug,
        name: context.tenant.name,
        branding: {
          logo: context.tenant.logo,
          // Add other branding fields as needed
        }
      });
    } catch (error) {
      next(error);
    }
  }
  
  async getInfo(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const context = getTenantContext();
      
      if (!context?.tenant) {
        throw new TenantNotFoundError('Organization not found');
      }
      
      successResponse(res, {
        slug: context.tenant.slug,
        name: context.tenant.name,
        description: context.tenant.description,
        logo: context.tenant.logo,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const tenantController = new TenantController();
```

```typescript
// src/domains/tenant/errors.ts
import { AppError } from '../../shared/utils/errors';

export class TenantNotFoundError extends AppError {
  constructor(message = 'Organization not found') {
    super(message, 404, 'TENANT_NOT_FOUND');
  }
}

export class TenantInactiveError extends AppError {
  constructor(message = 'Organization is currently inactive') {
    super(message, 403, 'TENANT_INACTIVE');
  }
}

export class NoTenantSubdomainError extends AppError {
  constructor(message = 'Please access via organization subdomain') {
    super(message, 400, 'NO_TENANT_SUBDOMAIN');
  }
}
```

### 6.2 Backend: Enhanced Tenant Resolver

```typescript
// src/shared/middleware/tenantResolver.ts (modifications)

// Add after line 248 (after tenant resolution attempts)
if (!tenant && tenantSlug) {
  // Subdomain was explicitly provided but no tenant found
  // This is definitively an invalid tenant - return 404
  logger.warn('Invalid tenant subdomain attempted', {
    slug: tenantSlug,
    hostname: getHostname(req),
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  });
  
  res.status(404).json({
    success: false,
    error: {
      code: 'TENANT_NOT_FOUND',
      message: 'Organization not found. Please check your URL or contact your administrator.',
    },
  });
  return;
}

// Existing code: No tenant and no subdomain - continue (main domain)
if (!tenant) {
  next();
  return;
}
```

### 6.3 Frontend: Tenant Validation

```typescript
// src/lib/tenant-validation.ts (complete rewrite)

/**
 * Tenant Validation Utilities
 * 
 * Validates that the current hostname/subdomain corresponds to a valid tenant.
 * Uses dedicated /tenant/validate endpoint for reliable validation.
 */

const BASE_DOMAINS = [
  'dev.edusyn.online',
  'edusyn.online',
  'dev.lvh.me',
  'lvh.me',
  'localhost',
];

export interface TenantInfo {
  slug: string;
  name: string;
  branding?: {
    logo?: string;
    primaryColor?: string;
  };
}

export interface TenantValidationResult {
  exists: boolean;
  tenant?: TenantInfo;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * Extract tenant slug from current hostname
 */
export function extractTenantSlug(): string | null {
  if (typeof window === 'undefined') return null;
  
  const hostname = window.location.hostname.toLowerCase();
  
  if (BASE_DOMAINS.includes(hostname)) {
    return null;
  }
  
  for (const baseDomain of BASE_DOMAINS) {
    const suffix = `.${baseDomain}`;
    if (hostname.endsWith(suffix)) {
      const subdomain = hostname.slice(0, -suffix.length);
      if (subdomain && /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(subdomain)) {
        return subdomain;
      }
    }
  }
  
  return null;
}

/**
 * Check if current hostname is development environment
 */
export function isDevEnvironment(): boolean {
  if (typeof window === 'undefined') return false;
  const hostname = window.location.hostname.toLowerCase();
  return hostname.endsWith('.dev.edusyn.online') || 
         hostname === 'dev.edusyn.online' ||
         hostname.includes('localhost') ||
         hostname.includes('lvh.me');
}

/**
 * Get the main domain for redirect
 */
export function getMainDomain(): string {
  return isDevEnvironment() ? 'dev.edusyn.online' : 'edusyn.online';
}

/**
 * Validate that current subdomain corresponds to a valid tenant
 * 
 * @returns TenantValidationResult with exists flag and optional tenant info
 */
export async function validateTenantExists(): Promise<TenantValidationResult> {
  const tenantSlug = extractTenantSlug();
  
  // Main domain - validation passes (no tenant needed)
  if (!tenantSlug) {
    return { exists: true };
  }
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch('/api/v1/tenant/validate', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      const data = await response.json();
      return { 
        exists: true, 
        tenant: data.data 
      };
    }
    
    if (response.status === 404) {
      const data = await response.json();
      return { 
        exists: false, 
        error: data.error 
      };
    }
    
    // Other errors (5xx, etc.) - be conservative, allow proceeding
    console.warn('Tenant validation returned unexpected status:', response.status);
    return { exists: true };
    
  } catch (error) {
    // Network error or timeout - allow proceeding
    // Backend will catch invalid tenant on actual API calls
    if (error instanceof Error && error.name === 'AbortError') {
      console.warn('Tenant validation timed out');
    } else {
      console.warn('Tenant validation network error:', error);
    }
    return { exists: true };
  }
}

/**
 * Redirect to main domain if tenant is invalid
 * 
 * @param onValid - Callback when tenant is valid (or validation skipped)
 */
export async function redirectToMainDomainIfInvalid(
  onValid: (tenant?: TenantInfo) => void
): Promise<void> {
  const result = await validateTenantExists();
  
  if (!result.exists) {
    // Invalid tenant - redirect to main domain with error
    const mainDomain = getMainDomain();
    const protocol = window.location.protocol;
    const errorCode = result.error?.code || 'TENANT_NOT_FOUND';
    
    window.location.href = `${protocol}//${mainDomain}?error=${errorCode}`;
    return;
  }
  
  // Valid tenant or main domain - continue
  onValid(result.tenant);
}
```

### 6.4 Frontend: Tenant Validator Component

```tsx
// src/components/shared/tenant-validator.tsx (complete rewrite)
'use client';

import { useEffect, useState, type ReactNode, createContext, useContext } from 'react';
import { validateTenantExists, getMainDomain, type TenantInfo } from '@/lib/tenant-validation';

interface TenantValidatorProps {
  children: ReactNode;
}

type ValidationState = 'loading' | 'valid' | 'invalid' | 'redirecting';

// Context to share tenant info with children
interface TenantContextValue {
  tenant: TenantInfo | null;
  isValidating: boolean;
}

const TenantContext = createContext<TenantContextValue>({
  tenant: null,
  isValidating: true,
});

export function useTenant() {
  return useContext(TenantContext);
}

/**
 * Validates that the current subdomain corresponds to a valid tenant.
 * If not, redirects to the main domain.
 */
export function TenantValidator({ children }: TenantValidatorProps) {
  const [state, setState] = useState<ValidationState>('loading');
  const [tenant, setTenant] = useState<TenantInfo | null>(null);

  useEffect(() => {
    let mounted = true;
    
    async function validate() {
      const result = await validateTenantExists();
      
      if (!mounted) return;
      
      if (!result.exists) {
        setState('redirecting');
        
        // Redirect to main domain with error indicator
        const mainDomain = getMainDomain();
        const protocol = window.location.protocol;
        const errorCode = result.error?.code || 'TENANT_NOT_FOUND';
        
        // Small delay to show redirect message
        setTimeout(() => {
          window.location.href = `${protocol}//${mainDomain}?error=${errorCode}`;
        }, 500);
        
        return;
      }
      
      // Valid tenant
      setTenant(result.tenant || null);
      setState('valid');
    }
    
    validate();
    
    // Timeout fallback - don't block forever
    const timeoutId = setTimeout(() => {
      if (mounted && state === 'loading') {
        console.warn('Tenant validation timeout - proceeding anyway');
        setState('valid');
      }
    }, 3000);

    return () => {
      mounted = false;
      clearTimeout(timeoutId);
    };
  }, []);

  // Loading state
  if (state === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirecting state
  if (state === 'redirecting' || state === 'invalid') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4 text-center max-w-md px-4">
          <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
            <svg className="h-6 w-6 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-foreground">Organization Not Found</h1>
          <p className="text-muted-foreground">
            The organization you're looking for doesn't exist or may have been removed.
          </p>
          <p className="text-sm text-muted-foreground">Redirecting you to the home page...</p>
        </div>
      </div>
    );
  }

  // Valid state - render children with tenant context
  return (
    <TenantContext.Provider value={{ tenant, isValidating: false }}>
      {children}
    </TenantContext.Provider>
  );
}
```

---

## 7. Testing Strategy

### 7.1 Test Pyramid

```
                    ┌───────────────┐
                   │   E2E Tests    │ (10%)
                   │   Playwright   │
                  └───────────────────┘
                 ┌──────────────────────┐
                │   Integration Tests   │ (30%)
                │    Supertest + Jest   │
               └────────────────────────┘
              ┌───────────────────────────┐
             │       Unit Tests           │ (60%)
             │    Jest + Testing Library  │
            └─────────────────────────────┘
```

### 7.2 Test Matrix

| Scenario | Unit | Integration | E2E |
|----------|------|-------------|-----|
| Extract tenant slug | ✅ | - | - |
| Validate tenant exists | ✅ | ✅ | - |
| Tenant resolver middleware | ✅ | ✅ | - |
| Tenant validate endpoint | - | ✅ | - |
| Valid tenant login flow | - | - | ✅ |
| Invalid tenant redirect | - | - | ✅ |
| Cross-tenant access block | - | ✅ | ✅ |
| Cache hit/miss | ✅ | ✅ | - |
| Network error handling | ✅ | - | - |

### 7.3 Test Data

```typescript
// test/fixtures/tenants.ts
export const testTenants = {
  valid: {
    id: 'test-tenant-id-1',
    slug: 'coaching-demo',
    name: 'Bright Future Coaching',
    isActive: true,
    deletedAt: null,
  },
  inactive: {
    id: 'test-tenant-id-2',
    slug: 'inactive-org',
    name: 'Inactive Organization',
    isActive: false,
    deletedAt: null,
  },
  deleted: {
    id: 'test-tenant-id-3',
    slug: 'deleted-org',
    name: 'Deleted Organization',
    isActive: true,
    deletedAt: new Date(),
  },
};

export const testHostnames = {
  valid: 'coaching-demo.edusyn.online',
  invalid: 'nonexistent.edusyn.online',
  mainDomain: 'edusyn.online',
  devDomain: 'dev.edusyn.online',
  localhost: 'localhost:3001',
  tenantLocalhost: 'coaching-demo.localhost:3001',
};
```

---

## 8. Rollout Plan

### 8.1 Deployment Sequence

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        DEPLOYMENT SEQUENCE                               │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Step 1: Backend Deployment (Backwards Compatible)                       │
│  ├── Deploy tenant domain module                                        │
│  ├── Deploy enhanced tenantResolver                                     │
│  ├── Verify /tenant/validate endpoint                                   │
│  └── Verify existing functionality unaffected                           │
│           │                                                              │
│           ▼                                                              │
│  Step 2: Verification (30 minutes)                                       │
│  ├── Test valid tenant: coaching-demo.edusyn.online                     │
│  ├── Test invalid tenant: abcd.edusyn.online (expect 404)               │
│  ├── Test main domain: edusyn.online                                    │
│  └── Check error rates in Sentry                                        │
│           │                                                              │
│           ▼                                                              │
│  Step 3: Frontend Deployment                                             │
│  ├── Deploy updated tenant-validation.ts                                │
│  ├── Deploy updated tenant-validator.tsx                                │
│  └── Clear CDN cache if applicable                                      │
│           │                                                              │
│           ▼                                                              │
│  Step 4: Full Verification (1 hour)                                      │
│  ├── E2E test: valid tenant login                                       │
│  ├── E2E test: invalid tenant redirect                                  │
│  ├── Monitor user complaints                                            │
│  └── Monitor error rates                                                │
│           │                                                              │
│           ▼                                                              │
│  Step 5: Rollback Decision Point                                         │
│  ├── If errors > 5% increase: ROLLBACK                                  │
│  ├── If user complaints: INVESTIGATE                                    │
│  └── If all clear: PROCEED                                              │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 8.2 Rollback Procedure

```bash
# Backend rollback
git revert <commit-hash>
npm run build
npm run deploy:production

# Frontend rollback
git revert <commit-hash>
npm run build
vercel deploy --prod

# Cache clear (if needed)
redis-cli FLUSHDB
```

### 8.3 Feature Flags (Optional)

```typescript
// Enable feature flag for gradual rollout
const ENABLE_STRICT_TENANT_VALIDATION = process.env.ENABLE_STRICT_TENANT_VALIDATION === 'true';

// In tenantResolver
if (ENABLE_STRICT_TENANT_VALIDATION && !tenant && tenantSlug) {
  // New strict behavior
  return res.status(404).json({ ... });
}
// Old permissive behavior
next();
```

---

## 9. Risk Mitigation

### 9.1 Risk Matrix

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| False positive 404s | Low | High | Extensive testing, gradual rollout |
| Cache inconsistency | Medium | Medium | Cache versioning, explicit invalidation |
| Frontend validation timeout | Low | Low | Fallback to allow, timeout handling |
| Cross-tenant data leak | Very Low | Critical | Existing auth middleware validated |
| Performance degradation | Low | Medium | New endpoint is lightweight |

### 9.2 Mitigation Strategies

**False Positive 404s**:
- Test with ALL existing tenant slugs before deployment
- Log all 404s for first 24 hours for review
- Keep old behavior behind feature flag for quick rollback

**Cache Inconsistency**:
- Add cache version prefix (v2)
- Implement explicit invalidation on tenant updates
- Reduce memory cache TTL during rollout

**Frontend Validation Timeout**:
- 5 second timeout with fallback to allow
- 3 second component timeout with proceed
- Log timeouts for monitoring

---

## 10. Success Metrics

### 10.1 Key Performance Indicators

| Metric | Current | Target | Measurement |
|--------|---------|--------|-------------|
| Invalid tenant 404 rate | 0% | 100% | Sentry/Logs |
| False positive 404 rate | N/A | < 0.1% | Sentry/User reports |
| Tenant validation latency p99 | N/A | < 100ms | APM |
| Cache hit rate | ~80% | > 90% | Prometheus |
| Login page load for invalid tenant | 100% | 0% | E2E tests |

### 10.2 Monitoring Dashboard

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     TENANT VALIDATION DASHBOARD                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐         │
│  │ Validation/min  │  │ 404 Rate        │  │ Latency p99     │         │
│  │     1,234       │  │    0.02%        │  │     45ms        │         │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘         │
│                                                                          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐         │
│  │ Cache Hit Rate  │  │ Memory Cache    │  │ Redis Cache     │         │
│  │     94%         │  │    85%          │  │     9%          │         │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘         │
│                                                                          │
│  Recent 404s:                                                            │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │ Slug          │ Count │ Last Seen        │ IP               │    │
│  │ abcd          │ 15    │ 2 minutes ago    │ 192.168.1.1      │    │
│  │ test123       │ 8     │ 5 minutes ago    │ 10.0.0.1         │    │
│  │ foobar        │ 3     │ 1 hour ago       │ 172.16.0.1       │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 10.3 Alert Thresholds

| Alert | Threshold | Action |
|-------|-----------|--------|
| High 404 rate | > 5% of requests | Investigate immediately |
| Validation timeout | > 1% of requests | Check backend health |
| Cache miss spike | > 30% | Check Redis connection |
| Latency p99 | > 500ms | Scale or optimize |

---

## Appendix A: File Change Summary

### Backend Changes

| File | Action | Changes |
|------|--------|---------|
| `src/domains/tenant/index.ts` | Create | Module exports |
| `src/domains/tenant/routes.ts` | Create | Route definitions |
| `src/domains/tenant/controllers/index.ts` | Create | Validate, getInfo controllers |
| `src/domains/tenant/errors.ts` | Create | TenantNotFoundError, etc. |
| `src/shared/middleware/tenantResolver.ts` | Modify | Add strict 404 for invalid subdomain |
| `src/app.ts` | Modify | Mount tenant routes |
| `src/infrastructure/tenant/cache.ts` | Modify | Add version prefix, invalidation |

### Frontend Changes

| File | Action | Changes |
|------|--------|---------|
| `src/lib/tenant-validation.ts` | Rewrite | Use /tenant/validate endpoint |
| `src/components/shared/tenant-validator.tsx` | Rewrite | Handle invalid state, add context |
| `src/app/tenant-not-found/page.tsx` | Create | Error page for redirects |

---

## Appendix B: Glossary

| Term | Definition |
|------|------------|
| Tenant | An organization/customer with their own subdomain |
| Slug | URL-safe identifier for tenant (e.g., "coaching-demo") |
| Tenant Context | AsyncLocalStorage-stored tenant info for current request |
| Tenant Resolver | Middleware that extracts tenant from hostname |
| Cross-tenant | Access attempt from one tenant to another's data |

---

## Appendix C: References

1. [Finbuckle.MultiTenant Documentation](https://www.finbuckle.com/MultiTenant/)
2. [Vercel Platforms Starter](https://github.com/vercel/platforms)
3. [Django-Tenants Documentation](https://django-tenants.readthedocs.io/)
4. [Laravel Multitenancy](https://spatie.be/docs/laravel-multitenancy/)
5. [Node.js AsyncLocalStorage](https://nodejs.org/api/async_context.html)
6. [Prisma Client Extensions](https://www.prisma.io/docs/concepts/components/prisma-client/client-extensions)

---

## Document Approval

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Author | Architecture Team | Feb 3, 2026 | ✅ |
| Technical Review | | | |
| Product Owner | | | |
| Security Review | | | |
