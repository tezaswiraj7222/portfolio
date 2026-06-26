# Online Fee Payment System Design Plan

## 1. System Architecture

The Online Fee Payment System will follow a standard Gateway-Backend-Client architecture.

1.  **Client (Frontend Portal)**: The parent logs in, views outstanding fees, and initiates payment.
2.  **Backend (Node.js/Express)**: Handles secure communication with the Payment Gateway (Razorpay), manages orders, verifies signatures, handles webhooks, and manages domain logic (fees, receipts, notifications).
3.  **Payment Gateway (Razorpay)**: Processing engine for payments. Supports UPI, Netbanking, Cards (essential for India).

**High-Level Flow**:
- **Initiation**: Client requests backend to create an "Order". Backend creates an order in DB and creates a Razorpay Order, returning the Razorpay Order ID.
- **Checkout**: Client opens Razorpay Checkout using the Order ID.
- **Verification (Sync)**: Client sends the success signature back to the backend. Backend verifies and marks payment successful.
- **Verification (Async/Webhook)**: Razorpay sends a `payment.captured` webhook. Backend idempotently processes this in case the sync verification failed (e.g., user closed browser too quickly).

## 2. Payment Provider Choice

**Selected Provider**: **Razorpay**
*Reasoning*: Razorpay is the industry standard for Indian SaaS/ERP platforms. It has excellent support for UPI, Cards, NetBanking, and EMIs. It provides robust SDKs for Node.js, excellent webhook reliability, and automated payment link features which are perfect for school ERPs.

## 3. Database Schema Changes

We will introduce changes to `prisma/schema.prisma` to track online gateways and idempotency.

```prisma
// 1. Add fields to existing Payment model for online gateway integration
model Payment {
  // ... existing fields ...
  gatewayOrderId   String?  @unique // Razorpay Order ID (e.g., order_xxxx)
  gatewayPaymentId String?  @unique // Razorpay Payment ID (e.g., pay_xxxx)
  gatewaySignature String?  // Verification signature
  gatewayStatus    String?  // 'created', 'attempted', 'paid', etc.

  // Optional: Link to a specific Invoice if not already present
  invoiceId        String?  @db.Uuid
  invoice          Invoice? @relation(fields: [invoiceId], references: [id])
}

// 2. New Model for Webhook Event Idempotency
model WebhookEvent {
  id             String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  provider       String   // e.g., 'RAZORPAY'
  eventId        String   // e.g., 'evnt_xxxx'
  eventType      String   // e.g., 'payment.captured'
  payload        Json     // Full webhook payload for audit/debugging
  status         String   // 'PROCESSED', 'FAILED'
  error          String?  // Stack trace or error message if failed
  processedAt    DateTime @default(now())

  @@unique([provider, eventId]) // Critical for Idempotency
  @@index([eventId])
  @@map("webhook_events")
}
```

## 4. Full User Journey

1.  **Admin Context**: Admin generates monthly/term fees (Invoices) for students.
2.  **Parent Notification**: An automated email/SMS is sent to the parent containing a link to the payment portal.
3.  **Parent Portal**: Parent logs in, sees the outstanding `Invoice`. Clicks "Pay Online".
4.  **Order Creation**: Frontend calls `POST /api/v1/fees/payments/order`. Backend creates a Razorpay Order and a `Payment` record in `PENDING` state.
5.  **Payment Processing**: Parent uses Razorpay UI to pay (e.g., via UPI).
6.  **Confirmation (Client)**: On success, frontend receives `razorpay_payment_id` and `razorpay_signature`. It calls `POST /api/v1/fees/payments/verify`.
7.  **System Recording**: Backend verifies the signature using Razorpay Secret. Updates `Payment` to `COMPLETED`. Updates `Invoice` balance.
8.  **Receipt & Communication**: Backend triggers the `PaymentConfirmation` email containing a PDF receipt.

## 5. Webhook Flow & Idempotency Design

**Webhook URL**: `POST /api/v1/webhooks/razorpay`

1.  **Signature Validation**: Validate `x-razorpay-signature` header using `crypto.createHmac`.
2.  **Idempotency Check**:
    - Query `WebhookEvent` where `provider = 'RAZORPAY'` and `eventId = request.body.id`.
    - If exists, return `200 OK` (already processed).
3.  **Processing (Inside Prisma Transaction)**:
    - Update `Payment` status based on the payload (e.g., `payment.captured` -> `COMPLETED`, `payment.failed` -> `FAILED`).
    - If `COMPLETED`, apply the payment to the corresponding student ledger/invoice.
    - Insert record into `WebhookEvent` table with status `PROCESSED`.
4.  **Async Hooks**: Outside transaction, dispatch email/notification events if the status changed to `COMPLETED`.

## 6. Communication Events

*   **Payment Request Email**: Triggered manually by Admin or automatically on fee generation. Template will include "Pay Now" CTA pointing to the parent portal.
*   **Payment Success Email**: Triggered securely ONLY when backend verifies payment (via Sync Verify or Webhook). Uses `payment-confirmation` template. Attach PDF receipt.
*   **Payment Failed Email**: Triggered if a webhook indicates failure, asking them to try again.

## 7. API Design

### Payment Endpoints
*   `POST /api/v1/fees/payments/create-order`
    *   **Auth**: Parent/Student token required.
    *   **Body**: `{ invoiceId: string, amount: number }`
    *   **Response**: `{ orderId: string, amount: number, currency: string, keyId: string }`
*   `POST /api/v1/fees/payments/verify`
    *   **Auth**: Parent/Student token required.
    *   **Body**: `{ razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string }`
    *   **Response**: `{ success: boolean, paymentId: string }`
*   `GET /api/v1/fees/payments/:id/receipt`
    *   **Auth**: Required.
    *   **Response**: PDF stream.

### Webhook Endpoint
*   `POST /api/v1/webhooks/razorpay`
    *   **Auth**: None (Uses Razorpay Signature Verification).
    *   **Body**: Standard Razorpay Webhook Payload.
    *   **Response**: `200 OK` (Always, unless server crashes, to prevent retries of successfully processed events).

## 8. Error Handling & Security Considerations

*   **Security**: The Razorpay Key Secret must NEVER be exposed to the frontend. Webhook signatures must be strictly validated.
*   **Amount Tampering**: The backend will enforce that the requested order amount exactly matches the outstanding `Invoice` amount to prevent partial/tampered payments.
*   **Race Conditions**: Handled via Prisma transactions and Idempotency key (`eventId`). The `Payment` update query will ensure it only transitions `PENDING -> COMPLETED`.
*   **Retry Logic**: Webhook handler must be fast. Heavy tasks like PDF generation and sending emails must be non-blocking (e.g., using `setTimeout` or a queue, wrapped in try-catch) so the 200 OK response is sent to Razorpay quickly.

## 9. Phased Implementation Plan

*   **Phase 1: Database & Configuration**
    *   Update `prisma.schema`. Run `prisma generate` and `prisma migrate dev`.
    *   Add Razorpay API keys to `.env` and `config/index.ts`.
*   **Phase 2: Payment Provider Service**
    *   Create `RazorpayService` wrapper (Order creation, Signature verification).
*   **Phase 3: Core API Endpoints**
    *   Implement `create-order` and `verify` controllers and routes.
*   **Phase 4: Webhook Integration**
    *   Implement webhook controller with signature validation and idempotency.
*   **Phase 5: Notification & Receipts**
    *   Hook in existing `PaymentConfirmation` email.
    *   Generate PDF receipt (using an existing library like `pdfkit` or rendering HTML).
