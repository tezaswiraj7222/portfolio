# Tuition ERP Backend

A comprehensive, modular monolith backend for managing tuition centers. Built with Node.js, Express, TypeScript, Prisma, and PostgreSQL.

## Features

### Core Domains

- **Auth**: JWT-based authentication with roles and permissions
- **Course**: Course and subject management with prerequisites
- **Batch**: Batch scheduling, enrollment, and capacity management
- **Enquiry**: Lead management with follow-ups and conversion workflow
- **Student**: Student profiles, guardians, and course enrollment
- **Fees**: Ledger-based accounting with payments, discounts, waivers, and refunds
- **Attendance**: Session tracking, attendance marking, and correction requests
- **Exam**: Exam types, grade scales, exams, and result management
- **Communication**: Notification templates, SMS/Email/Push notifications

### Technical Features

- 🏢 **Multi-tenancy**: Tenant and branch isolation on all data
- 🔐 **Role-based Access Control**: Fine-grained permissions
- 📝 **Audit Logging**: Complete audit trail for sensitive operations
- 💰 **Ledger-based Fees**: Double-entry style financial tracking
- 🔄 **Soft Deletes**: Data preservation across all entities
- ✅ **Input Validation**: Zod-based schema validation
- 📊 **Structured Logging**: Winston with file rotation

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript 5.3
- **Framework**: Express.js 4.x
- **ORM**: Prisma 5.x
- **Database**: PostgreSQL 14+
- **Auth**: JWT (jsonwebtoken, bcryptjs)
- **Validation**: Zod
- **Logging**: Winston + Morgan

## Getting Started

### Prerequisites

- Node.js 18 or higher
- PostgreSQL 14+ (or a hosted DB like Supabase)
- npm

### Installation

1. **Clone the repository**

```bash
git clone <repo-url> tuition-erp
cd tuition-erp
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
cp .env.example .env
```

Edit `.env` with your configuration. At minimum you need:

```env
# Pooled connection (used by the app at runtime)
DATABASE_URL="postgresql://user:password@localhost:5432/tuition_erp?schema=public"

# Direct connection (used by Prisma for migrations & codegen)
# If using Supabase: use the direct connection URL on port 5432
DIRECT_DATABASE_URL="postgresql://user:password@localhost:5432/tuition_erp"

JWT_SECRET="change-me-in-production"
JWT_REFRESH_SECRET="change-me-in-production"
```

> **Note:** `DIRECT_DATABASE_URL` is required by `prisma.config.ts` for migrations and `prisma generate`. If you use Supabase, this is the non-pooled connection on port 5432 (not the transaction pooler on 6543).

4. **Generate Prisma Client**

```bash
npm run db:generate
```

5. **Run Database Migrations**

```bash
npm run db:migrate
```

6. **Seed the Database**

```bash
npm run db:seed
```

7. **Start the Development Server**

```bash
npm run dev
```

The backend will start at `http://localhost:3000`

### Default Credentials

After seeding, you can login with:
- **Email**: `admin@edusyn.online`
- **Password**: `Admin@123`

> For demo tenants with multiple roles (Admin, Teacher, Accountant, Front Desk), run:  
> `npx ts-node scripts/setup-coaching-demo.ts`  
> See [scripts/DEV_DEMO_SETUP.md](scripts/DEV_DEMO_SETUP.md) for details.

### Running with the Frontend

The frontend (tuition-erpx) proxies API requests to this backend. Make sure:

1. Backend is running on port **3000** (the default)
2. Frontend's `.env` has `INTERNAL_API_URL=http://127.0.0.1:3000`
3. Access the app via a tenant subdomain, e.g. `http://demo.coaching.localhost:3001`

### Multi-Tenant Local Access

This app uses subdomain-based multi-tenancy. In local development:

- `demo.coaching.localhost:3001` → tenant slug `demo`
- `bright-future.coaching.localhost:3001` → tenant slug `bright-future`

No `/etc/hosts` edits needed — `*.localhost` resolves to `127.0.0.1` natively on most systems.

## Project Structure

```
src/
├── config/              # Configuration modules
│   ├── database.ts
│   ├── logger.ts
│   └── index.ts
├── domains/             # Domain modules
│   ├── auth/
│   │   ├── validators/  # Zod schemas
│   │   ├── types/       # TypeScript types
│   │   ├── repositories/# Data access
│   │   ├── services/    # Business logic
│   │   ├── controllers/ # HTTP handlers
│   │   └── routes/      # Express routes
│   ├── course/
│   ├── batch/
│   ├── enquiry/
│   ├── student/
│   ├── fees/
│   ├── attendance/
│   ├── exam/
│   └── communication/
├── middleware/          # Express middleware
│   ├── error-handler.ts
│   ├── auth.ts
│   ├── validation.ts
│   ├── audit.ts
│   └── tenant-context.ts
├── shared/              # Shared utilities
│   ├── types/
│   ├── constants/
│   ├── utils/
│   └── validators/
└── app.ts               # Application entry point
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/refresh` | Refresh token |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/change-password` | Change password |

### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List users |
| POST | `/api/users` | Create user |
| GET | `/api/users/:id` | Get user |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |
| POST | `/api/users/:id/roles` | Assign roles |

### Enquiries

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/enquiries` | List enquiries |
| POST | `/api/enquiries` | Create enquiry |
| GET | `/api/enquiries/:id` | Get enquiry |
| PUT | `/api/enquiries/:id` | Update enquiry |
| PATCH | `/api/enquiries/:id/status` | Update status |
| POST | `/api/enquiries/:id/follow-ups` | Add follow-up |
| POST | `/api/enquiries/:id/convert` | Convert to student |

### Courses

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/courses` | List courses |
| POST | `/api/courses` | Create course |
| GET | `/api/courses/:id` | Get course |
| PUT | `/api/courses/:id` | Update course |
| DELETE | `/api/courses/:id` | Delete course |
| POST | `/api/courses/:id/subjects` | Add subjects |

### Batches

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/batches` | List batches |
| POST | `/api/batches` | Create batch |
| GET | `/api/batches/:id` | Get batch |
| PUT | `/api/batches/:id` | Update batch |
| DELETE | `/api/batches/:id` | Delete batch |

### Students

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | List students |
| POST | `/api/students` | Create student |
| GET | `/api/students/:id` | Get student |
| PUT | `/api/students/:id` | Update student |
| POST | `/api/students/:id/enrollments` | Enroll in course |
| PUT | `/api/students/:id/enrollments/:enrollmentId` | Update enrollment |

### Fees

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/fees/structures` | List fee structures |
| POST | `/api/fees/structures` | Create fee structure |
| GET | `/api/fees/students/:studentId/ledger` | Get student ledger |
| POST | `/api/fees/students/:studentId/charge` | Charge fee |
| POST | `/api/fees/payments` | Record payment |
| POST | `/api/fees/payments/:id/cancel` | Cancel payment |
| POST | `/api/fees/discounts` | Apply discount |
| POST | `/api/fees/waivers` | Request waiver |
| POST | `/api/fees/refunds` | Request refund |

### Attendance

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/attendance/sessions` | List sessions |
| POST | `/api/attendance/sessions` | Create session |
| POST | `/api/attendance/sessions/:sessionId/mark` | Mark attendance |
| GET | `/api/attendance/students/:studentId/summary` | Get student summary |
| POST | `/api/attendance/corrections` | Request correction |
| PUT | `/api/attendance/corrections/:id/approve` | Approve correction |

### Exams

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/exams/types` | List exam types |
| POST | `/api/exams/types` | Create exam type |
| GET | `/api/exams/grade-scales` | List grade scales |
| POST | `/api/exams/grade-scales` | Create grade scale |
| GET | `/api/exams` | List exams |
| POST | `/api/exams` | Create exam |
| PATCH | `/api/exams/:id/status` | Update exam status |
| POST | `/api/exams/:id/results` | Enter results |

### Communication

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/communication/templates` | List templates |
| POST | `/api/communication/templates` | Create template |
| POST | `/api/communication/send` | Send notification |
| POST | `/api/communication/send-bulk` | Send bulk notification |
| GET | `/api/communication/notifications` | List notifications |

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed database |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:reset` | Reset database |
| `npm run typecheck` | TypeScript type check |
| `npm run lint` | Run ESLint |
| `npm test` | Run tests |

## Architecture

### Domain-Driven Design

Each domain follows a layered architecture:

1. **Validators**: Zod schemas for input validation
2. **Types**: TypeScript interfaces and types
3. **Repositories**: Data access layer (Prisma)
4. **Services**: Business logic layer
5. **Controllers**: HTTP request handlers
6. **Routes**: Express route definitions

### Multi-tenancy

All data is isolated by `tenant_id` and `branch_id`. The middleware extracts these from:
- JWT token (authenticated requests)
- Request headers (specific operations)

### Ledger-Based Fees

Financial transactions use a ledger system:
- Each transaction creates a ledger entry
- Running balance is maintained per student
- Payments are never deleted (only cancelled with reversal entries)
- Full audit trail for compliance

### Authentication Flow

1. User logs in with email/password
2. Server returns access token (15m) and refresh token (7d)
3. Client includes access token in Authorization header
4. When access token expires, use refresh token to get new tokens
5. Logout invalidates the refresh token

## License

ISC
