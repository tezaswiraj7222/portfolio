# School ERP - Complete API Documentation

> **Last Updated:** January 25, 2026  
> **For Integration:** Frontend Application Setup

---

## Table of Contents

1. [Gateway API](#gateway-api)
2. [Student Service API](#student-service-api)
3. [Fees Service API](#fees-service-api)
4. [Authentication Flow](#authentication-flow)
5. [Service Ports & Health](#service-ports--health)
6. [Integration Guide](#integration-guide)

---

## Gateway API

**Base URL:** `http://localhost:8088`  
**Swagger UI:** http://localhost:8088/swagger-ui.html  
**OpenAPI Spec:** http://localhost:8088/v3/api-docs

### Authentication Endpoints

#### 1. Login
```
POST /api/v1/auth/login
Content-Type: application/json

Request:
{
  "email": "student@school-erp.local",
  "password": "student123"
}

Response (200):
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJSUzI1NiIs...",
  "token_type": "Bearer",
  "expires_in": 300,
  "refresh_expires_in": 2592000,
  "scope": "openid email profile"
}

Error (401):
{
  "error": "authentication_failed",
  "message": "Invalid email or password"
}
```

#### 2. Refresh Token
```
POST /api/v1/auth/refresh
Content-Type: application/json

Request:
{
  "refreshToken": "<refresh_token_value>"
}

Response (200):
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJSUzI1NiIs...",
  "token_type": "Bearer",
  "expires_in": 300,
  "refresh_expires_in": 2592000,
  "scope": "openid email profile"
}

Error (401):
{
  "error": "refresh_failed",
  "message": "Invalid or expired refresh token"
}
```

#### 3. Logout
```
POST /api/v1/auth/logout
Content-Type: application/json

Request:
{
  "refreshToken": "<refresh_token_value>"
}

Response (204): No Content

Error (500):
Any error returns 204 (token may already be invalid)
```

---

## Student Service API

**Base URL:** `http://localhost:8083`  
**Swagger UI:** http://localhost:8083/swagger-ui.html  
**OpenAPI Spec:** http://localhost:8083/v3/api-docs  
**Requires:** JWT Token in `Authorization: Bearer <token>` header

### Student Endpoints

#### 1. Get All Students
```
GET /api/v1/students
Authorization: Bearer <access_token>
Tenancy: Automatic (from JWT token)

Query Parameters:
- page: number (default: 0)
- size: number (default: 20, max: 100)
- sort: string (e.g., "firstName,asc")

Response (200):
{
  "content": [
    {
      "id": "uuid",
      "admissionNumber": "ADM-2024-001",
      "firstName": "John",
      "lastName": "Doe",
      "dateOfBirth": "2010-01-15",
      "email": "student@example.com",
      "phone": "+1234567890",
      "parentEmail": "parent@example.com",
      "parentPhone": "+1234567890",
      "class": "10-A",
      "section": "A",
      "rollNumber": 1,
      "status": "ACTIVE",
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z"
    }
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 20,
    "totalElements": 150,
    "totalPages": 8
  }
}
```

#### 2. Get Student by ID
```
GET /api/v1/students/{studentId}
Authorization: Bearer <access_token>

Response (200): Student object (see above)

Error (404):
{
  "error": "NOT_FOUND",
  "message": "Student not found"
}
```

#### 3. Create Student
```
POST /api/v1/students
Authorization: Bearer <access_token>
Content-Type: application/json

Request:
{
  "admissionNumber": "ADM-2024-001",
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "2010-01-15",
  "email": "student@example.com",
  "phone": "+1234567890",
  "parentEmail": "parent@example.com",
  "parentPhone": "+1234567890",
  "class": "10-A",
  "section": "A",
  "rollNumber": 1
}

Response (201): Created Student object
```

#### 4. Update Student
```
PUT /api/v1/students/{studentId}
Authorization: Bearer <access_token>
Content-Type: application/json

Request: (same as Create, all fields optional)

Response (200): Updated Student object
```

#### 5. Delete Student
```
DELETE /api/v1/students/{studentId}
Authorization: Bearer <access_token>

Response (204): No Content
```

### GDPR Endpoints

#### 1. Export Student Data
```
GET /api/v1/students/gdpr/export-student-data
Authorization: Bearer <access_token>

Response (200): ZIP file with all student data (JSON format)
```

#### 2. Request Data Deletion
```
POST /api/v1/students/gdpr/request-deletion
Authorization: Bearer <access_token>

Response (202): Accepted - deletion scheduled
```

---

## Fees Service API

**Base URL:** `http://localhost:8082`  
**Swagger UI:** http://localhost:8082/swagger-ui.html  
**OpenAPI Spec:** http://localhost:8082/v3/api-docs  
**Requires:** JWT Token in `Authorization: Bearer <token>` header

### Invoice Endpoints

#### 1. Get All Invoices
```
GET /api/v1/invoices
Authorization: Bearer <access_token>

Query Parameters:
- page: number (default: 0)
- size: number (default: 20)
- status: DRAFT|SENT|PAID|OVERDUE (optional)
- studentId: uuid (optional)

Response (200):
{
  "content": [
    {
      "id": "uuid",
      "invoiceNumber": "INV-2024-001",
      "studentId": "uuid",
      "studentName": "John Doe",
      "amount": 50000.00,
      "currency": "INR",
      "dueDate": "2024-02-15",
      "status": "SENT",
      "items": [
        {
          "description": "Tuition Fee",
          "quantity": 1,
          "unitPrice": 50000.00,
          "total": 50000.00
        }
      ],
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z"
    }
  ],
  "pageable": {...}
}
```

#### 2. Get Invoice by ID
```
GET /api/v1/invoices/{invoiceId}
Authorization: Bearer <access_token>

Response (200): Invoice object (see above)
```

#### 3. Create Invoice
```
POST /api/v1/invoices
Authorization: Bearer <access_token>
Content-Type: application/json

Request:
{
  "studentId": "uuid",
  "invoiceNumber": "INV-2024-001",
  "dueDate": "2024-02-15",
  "items": [
    {
      "description": "Tuition Fee",
      "quantity": 1,
      "unitPrice": 50000.00
    }
  ]
}

Response (201): Created Invoice object
```

#### 4. Send Invoice
```
POST /api/v1/invoices/{invoiceId}/send
Authorization: Bearer <access_token>

Response (200): Invoice with status changed to SENT
```

#### 5. Record Payment
```
POST /api/v1/invoices/{invoiceId}/record-payment
Authorization: Bearer <access_token>
Content-Type: application/json

Request:
{
  "amount": 50000.00,
  "paymentMethod": "BANK_TRANSFER|CARD|CASH|CHEQUE",
  "reference": "TXN-2024-001"
}

Response (200): Invoice with status changed to PAID
```

### Webhook Endpoints

#### 1. Payment Confirmation Webhook
```
POST /api/v1/webhooks/payment-confirmed
Content-Type: application/json
X-Webhook-Signature: HMAC-SHA256 signature

Request:
{
  "paymentId": "uuid",
  "invoiceId": "uuid",
  "amount": 50000.00,
  "status": "CONFIRMED",
  "timestamp": "2024-01-15T10:00:00Z"
}

Response (200): Success
```

---

## Authentication Flow

### For Frontend Applications

1. **User Login**
   ```
   POST /api/v1/auth/login
   {
     "email": "user@example.com",
     "password": "password"
   }
   → Returns: access_token, refresh_token
   ```

2. **Store Tokens**
   - Store `access_token` in memory or secure storage
   - Store `refresh_token` in secure, httpOnly cookie

3. **Use Access Token**
   ```
   GET /api/v1/students
   Authorization: Bearer <access_token>
   ```

4. **Token Refresh (when token expires)**
   ```
   POST /api/v1/auth/refresh
   {
     "refreshToken": "<refresh_token>"
   }
   → Returns: new access_token, refresh_token
   ```

5. **Logout**
   ```
   POST /api/v1/auth/logout
   {
     "refreshToken": "<refresh_token>"
   }
   → Clear both tokens from client
   ```

---

## Service Ports & Health

### Current Running Services

| Service | App Port | Management Port | Status | Health Endpoint |
|---------|----------|-----------------|--------|-----------------|
| Gateway | 8088 | 9088 | ✅ Healthy | http://localhost:9088/actuator/health |
| Student Service | 8083 | 9083 | ✅ Healthy | http://localhost:9083/actuator/health |
| Fees Service | 8082 | 9082 | ⚠️ Checking | http://localhost:9082/actuator/health |
| Keycloak | 8080 | N/A | ✅ Healthy | http://localhost:8080/health/ready |

> **Security Note on Actuator Endpoints:** By design, only the `/actuator/health` and `/actuator/info` (and their trailing slash variants) endpoints are public without authentication on all microservices and the gateway. All other actuator routes (e.g. `/actuator/env`, `/actuator/metrics`) are strictly protected and require the `ADMIN` role. This applies to direct service access as well as routing through the API Gateway (e.g. `/api/v1/students/actuator/env`).
>
> **Gateway Anti-Bypass Protections:** The API Gateway employs strict exact-segment matching rules to mitigate matrix variable vulnerabilities (e.g. `actuator;bypass=1/env`), double slashes (`//`), URL encoding (`%2f`), and path traversal attempts (`..`, `%252e`). To access protected routes, ensure paths are well-formed.
| PostgreSQL | 5432 | N/A | ✅ Healthy | - |
| Redpanda | 9092 | 9644 | ⚠️ Checking | - |
| Prometheus | 9090 | N/A | ✅ Healthy | http://localhost:9090/-/healthy |
| Jaeger | 16686 | N/A | ✅ Healthy | http://localhost:14269 |
| Grafana | 3000 | N/A | ✅ Healthy | http://localhost:3000/api/health |

---

## Demo Users

| Username | Password | Role |
|----------|----------|------|
| admin@school-erp.local | admin123 | SUPER_ADMIN |
| teacher@school-erp.local | teacher123 | TEACHER |
| student@school-erp.local | student123 | STUDENT |
| parent@school-erp.local | parent123 | PARENT |

---

## Integration Guide

### For Copilot Agent in Frontend Project

Use this information to wire up APIs in your frontend:

**1. Authentication Setup**
- Endpoint: `POST http://localhost:8088/api/v1/auth/login`
- Store tokens on successful login
- Include `Authorization: Bearer <token>` in all subsequent requests
- Implement automatic token refresh before expiry

**2. Student Module**
- List: `GET http://localhost:8083/api/v1/students`
- Detail: `GET http://localhost:8083/api/v1/students/{id}`
- Create: `POST http://localhost:8083/api/v1/students`
- Update: `PUT http://localhost:8083/api/v1/students/{id}`
- Delete: `DELETE http://localhost:8083/api/v1/students/{id}`

**3. Fees Module**
- List Invoices: `GET http://localhost:8082/api/v1/invoices`
- Create Invoice: `POST http://localhost:8082/api/v1/invoices`
- Send Invoice: `POST http://localhost:8082/api/v1/invoices/{id}/send`
- Record Payment: `POST http://localhost:8082/api/v1/invoices/{id}/record-payment`

**4. Error Handling**
- All errors return JSON with `error` and `message` fields
- HTTP Status Codes:
  - 200: Success
  - 201: Created
  - 204: No Content (success with no body)
  - 400: Bad Request (validation error)
  - 401: Unauthorized (missing/invalid token)
  - 403: Forbidden (insufficient permissions)
  - 404: Not Found
  - 500: Server Error

**5. Pagination**
- All list endpoints support pagination
- Parameters: `page`, `size`, `sort`
- Response includes `pageable` object with total pages/elements

---

## OpenAPI Specs (Swagger JSON)

To get the full OpenAPI specification for each service:

```bash
# Gateway
curl http://localhost:8088/v3/api-docs

# Student Service
curl http://localhost:8083/v3/api-docs

# Fees Service
curl http://localhost:8082/v3/api-docs
```

These can be imported into tools like Postman, Swagger Editor, or OpenAPI generators.

---

## Notes for Frontend Development

1. **CORS:** Gateway has CORS configured for `http://localhost:3000` (typical React dev server)
2. **Token Expiry:** Access tokens expire in 5 minutes, refresh tokens in 30 days
3. **Multi-Tenancy:** Tenant ID is automatically determined from JWT token
4. **Rate Limiting:** Check headers for rate limit info
5. **Timeouts:** All requests have 30-second timeout

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| 401 Unauthorized | Ensure token is included in `Authorization: Bearer <token>` header |
| CORS errors | Token must be obtained from http://localhost:8088 |
| Service unavailable | Check service health endpoints listed above |
| Token expired | Use `/api/v1/auth/refresh` to get new token |
| Invalid email/password | Check demo users table above |


## Webhook Diagnostics
Operations to reconcile and replay webhooks.

### POST /api/v1/webhooks/diagnostics/reconciliation
Find current status of payments given a list of provider order IDs.

Request:
```json
{
  "providerOrderIds": ["order_123", "order_456"]
}
```

Response:
```json
{
  "payments": [
    {
      "providerOrderId": "order_123",
      "matchStatus": "FOUND",
      "paymentStatus": "SUCCESS",
      "providerReference": "pay_123"
    },
    {
      "providerOrderId": "order_456",
      "matchStatus": "NOT_FOUND",
      "paymentStatus": null,
      "providerReference": null
    }
  ]
}
```

### POST /api/v1/webhooks/diagnostics/replay
Unmarks the event as processed and replays it to process the webhook again.

Request:
```json
{
  "eventId": "event_123",
  "provider": "razorpay",
  "rawPayload": "{\"event\": \"payment.captured\", \"payload\": {...}}",
  "signature": "webhook_signature"
}
```

Response:
```json
{
  "success": true,
  "message": "Payment processed: pay_123"
}
```

## Custom Event Pipeline Observability Metrics
All custom observability metrics for event pipelines must include unified tag dimensions:
- `operation`: The operation type, channel, or topic being processed.
- `status`: The outcome status (e.g., `success`, `failure`, `error`, `duplicate`).
- `reason`: Additional context for the status (e.g., `none`, `exception_type`, `dlq`).

Metrics:
- `kafka.consumer.success`: Counter tracking successfully processed Kafka events.
- `kafka.consumer.failure`: Counter tracking Kafka events that failed processing and triggered retries.
- `kafka.consumer.latency`: Timer measuring the end-to-end processing duration of Kafka events.
- `kafka.consumer.errors`: Counter tracking events that exhausted retries and were routed to the Dead Letter Queue (DLQ).
- `kafka.consumer.duplicate`: Counter tracking duplicate events ignored due to idempotency checks.
- `kafka.consumer.lag`: Timer tracking the lag between event occurrence and processing time.

### Prometheus Alerts (Event Pipeline)
- **HighConsumerLag**: Alert triggered when `kafka.consumer.lag` exceeds an acceptable threshold (e.g., 5 seconds) for more than 5 minutes.
- **HighDLQErrorRate**: Alert triggered when `kafka.consumer.errors` increases significantly over a short period, indicating multiple retries failing and messages being routed to the DLQ.
- **ConsumerFailureSpike**: Alert triggered when `kafka.consumer.failure` rate exceeds a certain percentage of the `kafka.consumer.success` rate, indicating processing instability.

## Reports Service Event Pipeline Observability
The `reports-service` includes custom PromQL alerts configured in `infra/prometheus/alert-rules.yml`:
- **HighConsumerErrorRate**: Triggered when `kafka_consumer_failure_total` rate > 0. Validates `failure/retry handling`.
- **HighDLQErrorRate**: Triggered when `kafka_consumer_errors_total` rate > 0.05. Validates failures exceeding retries and routed to DLQ.
- **HighConsumerLag**: Triggered when `kafka_consumer_lag_seconds_max` > 5 seconds.
- **HighConsumerLatency**: Triggered when the average processing duration from `kafka_consumer_latency_seconds` > 5 seconds.
- **Idempotency**: All `reports-service` consumer instances utilize `EventHashGenerator` and native SQL insert assertions with ON CONFLICT DO NOTHING to strictly ensure duplicate processing is blocked and `deterministic aggregation outputs` are correctly populated.
