# Threat Model - School ERP System

## Executive Summary

This document identifies potential security threats to the School ERP system and provides mitigation strategies. The threat model follows the STRIDE framework (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege).

---

## System Architecture Overview

```
┌─────────────┐
│   Users     │
│ (Students,  │
│  Parents,   │
│  Teachers,  │
│  Staff)     │
└──────┬──────┘
       │ HTTPS
       ▼
┌─────────────────────────────────────┐
│   API Gateway (Spring Cloud)        │
│   - Authentication (Keycloak)       │
│   - Rate Limiting                   │
│   - CORS / CSP Headers              │
└──────┬──────────────────────────────┘
       │
       ├───────────┬──────────┬────────┬─────────┬──────────┐
       ▼           ▼          ▼        ▼         ▼          ▼
┌──────────┐ ┌──────────┐ ┌─────┐ ┌────────┐ ┌───────┐ ┌─────────┐
│ Student  │ │  Fees    │ │ ... │ │Reports │ │Commun.│ │Library  │
│ Service  │ │ Service  │ │     │ │Service │ │Service│ │Service  │
└────┬─────┘ └────┬─────┘ └──┬──┘ └───┬────┘ └───┬───┘ └────┬────┘
     │            │           │        │          │          │
     └────────────┴───────────┴────────┴──────────┴──────────┘
                              │
                         ┌────▼──────┐
                         │ PostgreSQL│
                         │ Database  │
                         └────┬──────┘
                              │
                    ┌─────────┴────────┐
                    ▼                  ▼
            ┌──────────────┐   ┌──────────────┐
            │   Kafka      │   │  HashiCorp   │
            │  (Events)    │   │    Vault     │
            └──────────────┘   └──────────────┘
```

---

## Asset Inventory

### Critical Assets
1. **Student Personal Data** (PII)
   - Name, DOB, address, phone, email
   - Guardian information
   - Medical records (if applicable)
   - Academic performance
   - Threat Level: **CRITICAL**

2. **Financial Data**
   - Fee transactions
   - Payment gateway credentials
   - Bank account details
   - Threat Level: **CRITICAL**

3. **Authentication Credentials**
   - User passwords
   - JWT tokens
   - API keys
   - OAuth client secrets
   - Threat Level: **CRITICAL**

4. **System Infrastructure**
   - Database servers
   - Application servers
   - Kafka message bus
   - Vault secrets store
   - Threat Level: **HIGH**

5. **Business Logic**
   - Grade calculations
   - Fee calculations
   - Attendance algorithms
   - Threat Level: **MEDIUM**

---

## Threat Analysis (STRIDE)

### 1. Spoofing Identity

#### Threat: Attacker Impersonates Legitimate User
- **Attack Vector**: Stolen credentials, phished JWT tokens
- **Impact**: Unauthorized access to student data, grade manipulation
- **Likelihood**: HIGH
- **Severity**: CRITICAL

**Mitigations:**
- ✅ Strong password policies (12+ chars, complexity)
- ✅ Multi-factor authentication for admin users
- ✅ Short-lived JWT tokens (5-15 minutes)
- ✅ Token rotation on refresh
- ✅ Session timeout (15 minutes idle)
- ✅ IP-based anomaly detection
- ⚠️ TODO: Device fingerprinting
- ⚠️ TODO: Behavioral biometrics

#### Threat: Service Impersonation
- **Attack Vector**: Rogue service connects to Kafka or database
- **Impact**: Data exfiltration, message injection
- **Likelihood**: MEDIUM
- **Severity**: HIGH

**Mitigations:**
- ✅ Mutual TLS for inter-service communication
- ✅ Service authentication via Vault AppRole
- ✅ Network segmentation (Kubernetes Network Policies)
- ✅ Certificate pinning
- ⚠️ TODO: Service mesh (Istio) for mTLS

---

### 2. Tampering

#### Threat: Database Record Tampering
- **Attack Vector**: SQL injection, compromised admin account
- **Impact**: Grade changes, fee waivers, attendance falsification
- **Likelihood**: MEDIUM
- **Severity**: CRITICAL

**Mitigations:**
- ✅ Parameterized queries (JPA/Hibernate)
- ✅ Input validation on all fields
- ✅ Audit trail for all modifications
- ✅ Immutable event log (Kafka)
- ✅ Database encryption at rest
- ⚠️ TODO: Blockchain for critical records (grades)
- ⚠️ TODO: Digital signatures for transcripts

#### Threat: Message Tampering in Kafka
- **Attack Vector**: Man-in-the-middle, compromised producer
- **Impact**: Fraudulent notifications, incorrect fee invoices
- **Likelihood**: LOW
- **Severity**: HIGH

**Mitigations:**
- ✅ Kafka TLS encryption
- ✅ Message signing (HMAC in event payload)
- ✅ Schema validation (Avro/JSON Schema)
- ⚠️ TODO: Kafka ACLs to restrict producer/consumer access

#### Threat: JWT Token Tampering
- **Attack Vector**: Algorithm confusion attack, weak signing key
- **Impact**: Privilege escalation, unauthorized access
- **Likelihood**: MEDIUM
- **Severity**: CRITICAL

**Mitigations:**
- ✅ RS256 (RSA) algorithm enforced
- ✅ Strong signing keys (4096-bit RSA)
- ✅ Signature validation on every request
- ✅ Issuer and audience validation
- ⚠️ TODO: JWK rotation every 90 days

---

### 3. Repudiation

#### Threat: User Denies Action
- **Attack Vector**: Insufficient logging, log tampering
- **Impact**: Cannot prove unauthorized access or fraud
- **Likelihood**: HIGH
- **Severity**: MEDIUM

**Mitigations:**
- ✅ Comprehensive audit logging (who, what, when, where)
- ✅ Correlation IDs for request tracing
- ✅ Immutable logs (write-once storage)
- ✅ Distributed tracing (Jaeger)
- ✅ Centralized log aggregation (Loki)
- ⚠️ TODO: Log signing (WORM storage)
- ⚠️ TODO: Blockchain audit trail for critical operations

---

### 4. Information Disclosure

#### Threat: Sensitive Data Leakage via API
- **Attack Vector**: Over-fetching, improper error handling
- **Impact**: Exposure of PII, passwords, internal system details
- **Likelihood**: HIGH
- **Severity**: CRITICAL

**Mitigations:**
- ✅ Field-level authorization (GraphQL)
- ✅ Generic error messages (no stack traces)
- ✅ PII masking in logs
- ✅ Sensitive data never in URLs
- ✅ HTTPS enforced everywhere
- ⚠️ TODO: Data Loss Prevention (DLP) scanning

#### Threat: Database Credential Exposure
- **Attack Vector**: Hardcoded secrets, exposed .env files
- **Impact**: Full database access, data exfiltration
- **Likelihood**: MEDIUM
- **Severity**: CRITICAL

**Mitigations:**
- ✅ Secrets in HashiCorp Vault
- ✅ No secrets in code repositories
- ✅ .env files in .gitignore
- ✅ Secret rotation every 90 days
- ✅ Vault policies enforce least privilege
- ⚠️ TODO: Dynamic database credentials

#### Threat: Payment Gateway Credentials Exposure
- **Attack Vector**: Compromised server, log files
- **Impact**: Financial fraud, unauthorized refunds
- **Likelihood**: LOW
- **Severity**: CRITICAL

**Mitigations:**
- ✅ API keys stored in Vault
- ✅ Webhook HMAC signature validation
- ✅ PCI-DSS compliance (if storing card data)
- ✅ Never log payment details
- ⚠️ TODO: Separate PCI-compliant environment

#### Threat: GDPR Data Export Abuse
- **Attack Vector**: Admin exports data of all students
- **Impact**: Mass PII disclosure
- **Likelihood**: MEDIUM
- **Severity**: HIGH

**Mitigations:**
- ✅ GDPR endpoints require elevated privileges
- ✅ Audit logging for all exports
- ✅ Rate limiting on export API
- ⚠️ TODO: Export requires approval workflow
- ⚠️ TODO: Watermark exports with requestor info

---

### 5. Denial of Service (DoS)

#### Threat: API Rate Limiting Bypass
- **Attack Vector**: Distributed bot network, amplification attacks
- **Impact**: Service unavailability, increased costs
- **Likelihood**: HIGH
- **Severity**: HIGH

**Mitigations:**
- ✅ Rate limiting per IP and per user
- ✅ Pagination enforced (max 100 items)
- ✅ Request size limits (10 MB max)
- ✅ Circuit breakers for downstream services
- ✅ CloudFlare / WAF in production
- ⚠️ TODO: CAPTCHA for public endpoints
- ⚠️ TODO: DDoS mitigation service (AWS Shield)

#### Threat: Resource Exhaustion (Database)
- **Attack Vector**: Expensive queries, connection pool exhaustion
- **Impact**: Database unavailability, cascading failures
- **Likelihood**: MEDIUM
- **Severity**: HIGH

**Mitigations:**
- ✅ Connection pool limits (20 per service)
- ✅ Query timeout (30 seconds)
- ✅ Database indexes optimized
- ✅ Slow query monitoring
- ⚠️ TODO: Read replicas for reporting queries
- ⚠️ TODO: Query result caching (Redis)

#### Threat: Kafka Topic Saturation
- **Attack Vector**: Event flood, large payloads
- **Impact**: Message lag, consumer failures
- **Likelihood**: LOW
- **Severity**: MEDIUM

**Mitigations:**
- ✅ Message size limits (1 MB max)
- ✅ Topic retention policies (7 days)
- ✅ Consumer lag monitoring
- ⚠️ TODO: Kafka quotas per producer
- ⚠️ TODO: Event schema validation

---

### 6. Elevation of Privilege

#### Threat: Horizontal Privilege Escalation
- **Attack Vector**: Manipulating student_id in API request
- **Impact**: User A accesses User B's data
- **Likelihood**: HIGH
- **Severity**: HIGH

**Mitigations:**
- ✅ Tenant ID validated in every query
- ✅ User context checked against resource owner
- ✅ @PreAuthorize on sensitive endpoints
- ✅ Integration tests for authorization
- ⚠️ TODO: Attribute-Based Access Control (ABAC)

#### Threat: Vertical Privilege Escalation
- **Attack Vector**: Exploiting RBAC misconfiguration
- **Impact**: Regular user gains admin access
- **Likelihood**: MEDIUM
- **Severity**: CRITICAL

**Mitigations:**
- ✅ Role hierarchy enforced
- ✅ Default deny policy
- ✅ Method-level security (@PreAuthorize)
- ✅ Regular role audits
- ⚠️ TODO: Separate admin console with stricter auth

#### Threat: SQL Injection leading to privilege escalation
- **Attack Vector**: Injecting SQL to modify roles table
- **Impact**: Attacker grants themselves admin role
- **Likelihood**: LOW
- **Severity**: CRITICAL

**Mitigations:**
- ✅ Parameterized queries only
- ✅ ORM (Hibernate) prevents raw SQL
- ✅ Database user has minimal privileges
- ✅ Input validation on all fields
- ⚠️ TODO: Web Application Firewall (WAF)

---

## Specific Attack Scenarios

### Scenario 1: Phishing Attack on Parents

**Attack Flow:**
1. Attacker sends email mimicking school
2. Parent clicks link to fake login page
3. Parent enters credentials
4. Attacker logs in as parent
5. Attacker views child's grades and contact info

**Mitigations:**
- Email authentication (SPF, DKIM, DMARC)
- Security awareness training
- MFA for all users
- Login anomaly detection (new device alerts)
- Short session timeouts

**Residual Risk:** MEDIUM (user education is key)

---

### Scenario 2: Insider Threat - Teacher Grade Manipulation

**Attack Flow:**
1. Teacher with database access
2. Directly modifies grades in database
3. Bypasses application audit logs

**Mitigations:**
- Separate database credentials per service
- Teachers do not have direct database access
- All grade changes via application API
- Audit trail for every grade modification
- Immutable event log (Kafka)
- Monthly audit reports reviewed by principal

**Residual Risk:** LOW (with proper controls)

---

### Scenario 3: Payment Webhook Replay Attack

**Attack Flow:**
1. Attacker captures legitimate payment webhook
2. Replays webhook multiple times
3. System marks invoice as paid multiple times
4. Attacker receives multiple refunds

**Mitigations:**
- HMAC signature validation on all webhooks
- Idempotency tokens (deduplicate by payment_id)
- Webhook replay detection (timestamp validation)
- Manual approval for refunds over threshold

**Residual Risk:** LOW (with idempotency)

---

### Scenario 4: Mass Data Exfiltration via GDPR Export

**Attack Flow:**
1. Attacker compromises admin account
2. Uses GDPR export API to download all student data
3. Exfiltrates PII for thousands of students

**Mitigations:**
- GDPR export requires DATA_PROTECTION_OFFICER role
- Rate limiting (1 export per minute)
- Audit logging with alerting
- Export requires approval workflow
- Watermark exports with requestor details
- Anomaly detection (multiple exports in short time)

**Residual Risk:** MEDIUM (admin compromise is critical)

---

## Security Metrics & KPIs

### Detection Metrics
- Mean Time to Detect (MTTD): Target < 5 minutes
- Failed login attempts per hour: Alert if > 10 per user
- Unauthorized API calls: Alert on any 403 responses
- Database query duration: Alert if p95 > 1 second

### Response Metrics
- Mean Time to Respond (MTTR): Target < 30 minutes
- Mean Time to Remediate: Target < 4 hours for critical issues

### Proactive Metrics
- Vulnerability scan frequency: Weekly
- Dependency update lag: < 30 days for security patches
- Security training completion: 100% annually

---

## Incident Response Plan

### Severity Levels

**P0 - Critical** (Active data breach, system compromise)
- Response time: Immediate (24/7)
- Escalation: CISO, CEO, Legal
- Actions: Isolate affected systems, engage forensics team

**P1 - High** (Suspected breach, DoS attack)
- Response time: < 1 hour
- Escalation: Security team, Engineering lead
- Actions: Investigate, implement emergency patches

**P2 - Medium** (Vulnerability discovered, unauthorized access attempt)
- Response time: < 4 hours
- Escalation: Engineering team
- Actions: Patch, review logs, strengthen controls

**P3 - Low** (Security misconfiguration, non-critical vulnerability)
- Response time: < 24 hours
- Escalation: Development team
- Actions: Remediate in next sprint

### Contact List
- Security Team: security@schoolerp.com
- On-call Engineer: +1-XXX-XXX-XXXX
- CISO: ciso@schoolerp.com
- External Forensics: forensics-partner@example.com

---

## Compliance Mapping

### GDPR (EU General Data Protection Regulation)
- Article 5: Data minimization ✅
- Article 15: Right to access ✅ (Export endpoint)
- Article 17: Right to erasure ✅ (Delete endpoint)
- Article 25: Data protection by design ✅
- Article 32: Security of processing ✅
- Article 33: Breach notification (72 hours) ⚠️ TODO: Automate

### FERPA (US Family Educational Rights and Privacy Act)
- Student record confidentiality ✅
- Parental access rights ✅
- Third-party disclosure restrictions ✅

### PCI-DSS (Payment Card Industry Data Security Standard)
- If storing card data: Level 1 compliance required ⚠️
- Recommendation: Use payment gateway (no card storage)

---

## Security Review Checklist

### Pre-Deployment
- [ ] Penetration test completed
- [ ] OWASP Top 10 addressed
- [ ] Dependency vulnerabilities resolved
- [ ] Secrets rotated
- [ ] Security sign-off obtained

### Post-Deployment
- [ ] Monitor for anomalies (first 48 hours)
- [ ] Review logs for suspicious activity
- [ ] Validate alerting is working
- [ ] Confirm backups are successful

---

## Continuous Improvement

### Quarterly Reviews
- Update threat model based on new features
- Review and update risk register
- Conduct tabletop exercises
- Review security metrics

### Annual Activities
- Third-party penetration test
- Security architecture review
- Threat modeling workshop
- Update incident response plan
- Compliance audit (GDPR, FERPA)

---

## References

- OWASP Top 10: https://owasp.org/www-project-top-ten/
- STRIDE Threat Modeling: https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats
- NIST Cybersecurity Framework: https://www.nist.gov/cyberframework
- CIS Controls: https://www.cisecurity.org/controls

---

## Document Control

- **Version**: 1.0
- **Last Updated**: 2024-12-14
- **Next Review**: 2025-03-14
- **Owner**: Security Team
- **Approved By**: CISO

---

**Classification: CONFIDENTIAL - Internal Use Only**
