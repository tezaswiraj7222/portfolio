# Saga Patterns in School ERP

This document describes the SAGA patterns implemented for distributed transactions in the School ERP system.

## Overview

The School ERP uses SAGA patterns to maintain data consistency across microservices without distributed transactions. We implement two patterns:

1. **Choreography Pattern** - Services communicate through events, no central coordinator
2. **Orchestrator Pattern** - A central service coordinates the saga steps

## Payment Saga

The Payment Saga handles the fee payment workflow:
1. Create Invoice
2. Initiate Payment
3. Confirm Payment (via webhook)
4. Update Ledger
5. Send Notification (receipt)

### Orchestrator Pattern - Success Flow

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant FeesService as Fees Service<br/>(Orchestrator)
    participant PaymentGateway as Payment Gateway<br/>(Razorpay)
    participant LedgerService as Ledger Service
    participant NotificationService as Notification Service
    participant Kafka

    Client->>FeesService: POST /invoices/{id}/pay
    activate FeesService
    
    Note over FeesService: Create SagaInstance<br/>Status: IN_PROGRESS<br/>Step: CREATE_INVOICE
    
    FeesService->>Kafka: Publish InvoiceCreatedEvent
    FeesService->>PaymentGateway: Create Order
    PaymentGateway-->>FeesService: Order ID
    
    Note over FeesService: Step: AWAIT_PAYMENT_CONFIRMATION
    
    FeesService-->>Client: Return Order Details
    deactivate FeesService

    Client->>PaymentGateway: Complete Payment
    PaymentGateway->>FeesService: Webhook: Payment Success
    activate FeesService
    
    Note over FeesService: Idempotency Check<br/>processed_events table
    
    Note over FeesService: Step: CONFIRM_PAYMENT
    FeesService->>FeesService: Update Payment Status
    FeesService->>FeesService: Update Invoice Status
    
    Note over FeesService: Step: UPDATE_LEDGER
    FeesService->>Kafka: Publish LedgerUpdatedEvent
    Kafka-->>LedgerService: LedgerUpdatedEvent
    LedgerService->>LedgerService: Create Ledger Entry
    
    Note over FeesService: Step: SEND_NOTIFICATION
    FeesService->>Kafka: Publish PaymentConfirmedEvent
    Kafka-->>NotificationService: PaymentConfirmedEvent
    NotificationService->>Client: Send Receipt Email/SMS
    
    Note over FeesService: Step: COMPLETE<br/>Status: COMPLETED
    deactivate FeesService
```

### Orchestrator Pattern - Failure & Compensation Flow

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant FeesService as Fees Service<br/>(Orchestrator)
    participant PaymentGateway as Payment Gateway
    participant LedgerService as Ledger Service
    participant Kafka

    Client->>FeesService: POST /invoices/{id}/pay
    activate FeesService
    
    FeesService->>PaymentGateway: Create Order
    PaymentGateway-->>FeesService: Order ID
    FeesService-->>Client: Return Order Details
    deactivate FeesService

    Client->>PaymentGateway: Complete Payment
    PaymentGateway->>FeesService: Webhook: Payment Success
    activate FeesService
    
    FeesService->>FeesService: Update Payment & Invoice
    FeesService->>Kafka: Publish LedgerUpdatedEvent
    
    Note over LedgerService: ❌ Ledger Update Fails<br/>(e.g., validation error)
    
    Note over FeesService: Start Compensation<br/>Status: COMPENSATING
    
    rect rgb(255, 200, 200)
        Note over FeesService: COMPENSATE_LEDGER
        FeesService->>Kafka: Publish LedgerReversalEvent
        
        Note over FeesService: COMPENSATE_PAYMENT
        FeesService->>Kafka: Publish PaymentCompensationRequestedEvent
        FeesService->>PaymentGateway: Initiate Refund
        
        Note over FeesService: COMPENSATE_INVOICE
        FeesService->>FeesService: Revert Invoice Status to PENDING
    end
    
    Note over FeesService: Status: COMPENSATED
    deactivate FeesService
```

### Choreography Pattern - Event-Driven Flow

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant FeesService as Fees Service
    participant Kafka
    participant PaymentService as Payment Service
    participant LedgerService as Ledger Service
    participant NotificationService as Notification Service

    Client->>FeesService: POST /invoices
    FeesService->>Kafka: Publish InvoiceCreatedEvent
    
    Kafka-->>PaymentService: InvoiceCreatedEvent
    PaymentService->>PaymentService: Create Payment Record
    
    Client->>PaymentService: POST /payments/initiate
    PaymentService->>Kafka: Publish PaymentInitiatedEvent
    
    Note over Client,PaymentService: Payment Gateway Interaction
    
    PaymentService->>Kafka: Publish PaymentConfirmedEvent
    
    par Parallel Processing
        Kafka-->>LedgerService: PaymentConfirmedEvent
        LedgerService->>LedgerService: Update Ledger
        LedgerService->>Kafka: Publish LedgerUpdatedEvent
    and
        Kafka-->>FeesService: PaymentConfirmedEvent
        FeesService->>FeesService: Update Invoice Status
    and
        Kafka-->>NotificationService: PaymentConfirmedEvent
        NotificationService->>Client: Send Receipt
    end
```

## Idempotency Handling

All event handlers use the `processed_events` table to ensure exactly-once processing:

```mermaid
flowchart TD
    A[Receive Event] --> B{Check processed_events<br/>by eventId + processor}
    B -->|Already Processed| C[Skip & Log]
    B -->|New Event| D[Process Event]
    D --> E{Processing<br/>Successful?}
    E -->|Yes| F[Insert into processed_events<br/>result: SUCCESS]
    E -->|No| G[Insert into processed_events<br/>result: FAILED]
    G --> H[Throw Exception / DLQ]
    F --> I[Return Success]
    C --> I
```

### Processed Events Table Schema

```sql
CREATE TABLE processed_events (
    event_id VARCHAR(100) PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    processed_at TIMESTAMPTZ DEFAULT NOW(),
    processor VARCHAR(100) NOT NULL,
    result VARCHAR(30),
    metadata JSONB
);

CREATE INDEX idx_processed_events_processor 
    ON processed_events(event_id, processor);
```

## Saga Instance State Machine

```mermaid
stateDiagram-v2
    [*] --> IN_PROGRESS: Start Saga
    
    IN_PROGRESS --> COMPLETED: All Steps Success
    IN_PROGRESS --> COMPENSATING: Step Failed
    
    COMPENSATING --> COMPENSATED: Compensation Complete
    COMPENSATING --> FAILED: Compensation Failed
    
    COMPLETED --> [*]
    COMPENSATED --> [*]
    FAILED --> [*]
    
    note right of IN_PROGRESS
        Steps: CREATE_INVOICE → INITIATE_PAYMENT → 
        AWAIT_CONFIRMATION → CONFIRM_PAYMENT → 
        UPDATE_LEDGER → SEND_NOTIFICATION → COMPLETE
    end note
    
    note right of COMPENSATING
        Steps: COMPENSATE_NOTIFICATION → 
        COMPENSATE_LEDGER → COMPENSATE_PAYMENT → 
        COMPENSATE_INVOICE → COMPENSATED
    end note
```

## Saga Data Structure

Each saga instance stores its state in JSON:

```json
{
  "invoiceId": "uuid",
  "invoiceNumber": "INV-2024-0001",
  "studentId": "uuid",
  "studentName": "John Doe",
  "guardianId": "parent-001",
  "invoiceAmount": 15000.00,
  "currency": "INR",
  "paymentId": "uuid",
  "paymentMethod": "UPI",
  "paymentProvider": "razorpay",
  "providerOrderId": "order_xxxxx",
  "providerPaymentId": "pay_xxxxx",
  "ledgerEntryId": "uuid",
  "notificationId": "uuid",
  "compensationReason": null,
  "failedStep": null,
  "errorMessage": null
}
```

## Configuration

```yaml
app:
  saga:
    max-retries: 3
    retry-delay-ms: 1000
    stuck-saga-timeout-minutes: 30
```

## Error Handling Best Practices

1. **Idempotency**: Always check `processed_events` before processing
2. **Compensation Order**: Compensate in reverse order of forward steps
3. **Retry Logic**: Use exponential backoff for transient failures
4. **Dead Letter Queue**: Send failed events to DLQ after max retries
5. **Monitoring**: Track saga durations and failure rates
6. **Timeouts**: Mark long-running sagas as stuck for manual review

## Kafka Topics

| Topic | Publisher | Consumers |
|-------|-----------|-----------|
| `school-erp.fees.invoice-created` | Fees Service | Notification, Reports |
| `school-erp.fees.payment-initiated` | Fees Service | - |
| `school-erp.fees.payment-confirmed` | Fees Service | Notification, Reports |
| `school-erp.fees.payment-failed` | Fees Service | Notification |
| `school-erp.fees.payment-compensation` | Fees Service | Payment Gateway |
| `school-erp.fees.ledger-updated` | Fees Service | Reports |
