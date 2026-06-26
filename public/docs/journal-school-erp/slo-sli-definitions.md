# Service Level Objectives (SLOs) & Service Level Indicators (SLIs)

## Overview

This document defines the Service Level Objectives (SLOs) and Service Level Indicators (SLIs) for the School ERP platform. These targets guide operational decisions, alerting thresholds, and capacity planning.

---

## Definitions

| Term | Definition |
|------|------------|
| **SLI** (Service Level Indicator) | A quantitative measure of service behavior (e.g., latency, error rate) |
| **SLO** (Service Level Objective) | A target value or range for an SLI (e.g., 99.9% availability) |
| **SLA** (Service Level Agreement) | A contract with consequences for missing SLOs |
| **Error Budget** | Allowable downtime/errors before SLO breach (100% - SLO target) |

---

## SLO Summary Table

| Service | SLI | SLO Target | Measurement Window | Error Budget |
|---------|-----|------------|-------------------|--------------|
| Gateway | Availability | 99.9% | 30 days rolling | 43.2 min/month |
| Gateway | Latency (p95) | < 200ms | 30 days rolling | - |
| Gateway | Latency (p99) | < 500ms | 30 days rolling | - |
| Student Service | Availability | 99.5% | 30 days rolling | 3.6 hrs/month |
| Student Service | Latency (p95) | < 300ms | 30 days rolling | - |
| Fees Service | Availability | 99.9% | 30 days rolling | 43.2 min/month |
| Fees Service | Payment Success Rate | 99.5% | 30 days rolling | - |
| All Services | Error Rate (5xx) | < 0.5% | 5 min rolling | - |
| Database | Availability | 99.95% | 30 days rolling | 21.6 min/month |
| Kafka | Message Delivery | 99.9% | 30 days rolling | - |

---

## Detailed SLO Definitions

### 1. Gateway Service

#### Availability SLO: 99.9%

**SLI Definition:**
```
availability = (successful_requests / total_requests) * 100

where:
  successful_requests = requests with HTTP status < 500
  total_requests = all HTTP requests to gateway
```

**Prometheus Query:**
```promql
# Availability over last 30 days
(
  sum(rate(http_server_requests_seconds_count{service="gateway",status!~"5.."}[30d]))
  /
  sum(rate(http_server_requests_seconds_count{service="gateway"}[30d]))
) * 100
```

**Error Budget Calculation:**
- 30 days = 43,200 minutes
- 99.9% SLO = 0.1% error budget
- Allowed downtime: 43.2 minutes/month

---

#### Latency SLO: p95 < 200ms, p99 < 500ms

**SLI Definition:**
```
latency_p95 = 95th percentile of request duration in milliseconds
latency_p99 = 99th percentile of request duration in milliseconds
```

**Prometheus Query:**
```promql
# p95 latency
histogram_quantile(0.95,
  sum(rate(http_server_requests_seconds_bucket{service="gateway"}[5m])) by (le)
) * 1000

# p99 latency
histogram_quantile(0.99,
  sum(rate(http_server_requests_seconds_bucket{service="gateway"}[5m])) by (le)
) * 1000
```

---

### 2. Student Service

#### Availability SLO: 99.5%

**SLI Definition:**
```
availability = (successful_requests / total_requests) * 100
```

**Prometheus Query:**
```promql
(
  sum(rate(http_server_requests_seconds_count{service="student-service",status!~"5.."}[30d]))
  /
  sum(rate(http_server_requests_seconds_count{service="student-service"}[30d]))
) * 100
```

**Error Budget:**
- Allowed downtime: 3.6 hours/month

---

#### Latency SLO: p95 < 300ms

**SLI Definition:**
```
latency_p95 = 95th percentile of request duration for read endpoints
```

**Prometheus Query:**
```promql
histogram_quantile(0.95,
  sum(rate(http_server_requests_seconds_bucket{
    service="student-service",
    method="GET"
  }[5m])) by (le)
) * 1000
```

---

### 3. Fees Service

#### Availability SLO: 99.9%

Higher availability target due to financial criticality.

**SLI Definition:**
```
availability = (successful_requests / total_requests) * 100
```

**Error Budget:**
- Allowed downtime: 43.2 minutes/month

---

#### Payment Success Rate SLO: 99.5%

**SLI Definition:**
```
payment_success_rate = (successful_payments / total_payment_attempts) * 100

where:
  successful_payments = payments with status COMPLETED
  total_payment_attempts = all payment attempts (excluding user cancellations)
```

**Prometheus Query:**
```promql
(
  sum(rate(payments_total{status="COMPLETED"}[30d]))
  /
  sum(rate(payments_total{status!="CANCELLED_BY_USER"}[30d]))
) * 100
```

---

### 4. Error Rate SLO: < 0.5% (5xx errors)

**Applies to:** All services

**SLI Definition:**
```
error_rate = (5xx_responses / total_responses) * 100
```

**Prometheus Query:**
```promql
# Per-service error rate
(
  sum(rate(http_server_requests_seconds_count{status=~"5.."}[5m])) by (service)
  /
  sum(rate(http_server_requests_seconds_count[5m])) by (service)
) * 100
```

---

### 5. Database (PostgreSQL)

#### Availability SLO: 99.95%

**SLI Definition:**
```
availability = (successful_connections / total_connection_attempts) * 100
```

**Prometheus Query:**
```promql
# PostgreSQL up status
avg_over_time(pg_up[30d]) * 100
```

---

### 6. Kafka/Event Delivery

#### Message Delivery SLO: 99.9%

**SLI Definition:**
```
delivery_rate = (messages_delivered / messages_produced) * 100
```

**Prometheus Query:**
```promql
# Kafka consumer lag should be near 0
sum(kafka_consumer_lag) by (topic, consumer_group)
```

---

## SLO-Based Alerting Thresholds

### Burn Rate Alerts

Use multi-window burn rate alerts for early warning:

| Alert | Burn Rate | Short Window | Long Window | Severity |
|-------|-----------|--------------|-------------|----------|
| 1-hour budget burn | 14.4x | 1m | 5m | Critical |
| 6-hour budget burn | 6x | 5m | 30m | Critical |
| 3-day budget burn | 1x | 30m | 6h | Warning |

**Example: Gateway Availability Burn Rate Alert**
```yaml
# 14.4x burn rate = consuming 1 hour of error budget in 5 minutes
- alert: GatewayHighBurnRate
  expr: |
    (
      sum(rate(http_server_requests_seconds_count{service="gateway",status=~"5.."}[1m]))
      /
      sum(rate(http_server_requests_seconds_count{service="gateway"}[1m]))
    ) > (14.4 * 0.001)
  for: 1m
  labels:
    severity: critical
  annotations:
    summary: "Gateway burning error budget at 14.4x rate"
    description: "At this rate, monthly error budget will be exhausted in 1 hour"
```

---

## Error Budget Policy

### Budget Consumption Thresholds

| Budget Remaining | Action |
|------------------|--------|
| > 50% | Normal operations, feature development continues |
| 25-50% | Increased focus on reliability, limit risky deployments |
| 10-25% | Freeze non-critical deployments, focus on stability |
| < 10% | Emergency mode, all hands on reliability |
| 0% | SLO breach, post-mortem required |

### Monthly Error Budget Review

1. Review error budget consumption weekly
2. Identify top contributors to budget burn
3. Prioritize reliability improvements when budget < 50%
4. Document all SLO breaches with post-mortems

---

## SLI Instrumentation

### Required Metrics per Service

Each service must expose:

```java
// Spring Boot Actuator + Micrometer metrics

// HTTP request metrics (automatic with actuator)
// - http_server_requests_seconds_count
// - http_server_requests_seconds_sum
// - http_server_requests_seconds_bucket

// Custom business metrics
@Timed(name = "student.create", description = "Time to create student")
public Student createStudent(StudentRequest request) { ... }

// Counter for business events
Counter.builder("payments.total")
    .tag("status", paymentStatus)
    .register(meterRegistry)
    .increment();
```

### Dashboard Panels

Each service dashboard should include:

1. **Availability** - Current vs SLO target
2. **Latency percentiles** - p50, p95, p99
3. **Error rate** - 5xx percentage
4. **Error budget remaining** - % of monthly budget
5. **Burn rate** - Current error budget consumption rate

---

## SLO Review Schedule

| Review | Frequency | Participants |
|--------|-----------|--------------|
| SLO metrics review | Weekly | SRE, Tech Lead |
| Error budget review | Bi-weekly | Engineering, Product |
| SLO target adjustment | Quarterly | Engineering, Product, Leadership |
| Comprehensive SLO audit | Annually | All stakeholders |

---

## Related Documents

- [Capacity Planning](capacity-planning.md)
- [Cost Estimates](cost-estimates.md)
- [Prometheus Alert Rules](../../infra/prometheus/alert-rules.yml)
