# Library Architecture Guidelines

## Overview

This document outlines best practices for building and maintaining a consistent, centralized component library in our monorepo architecture. The goal is to ensure the `school-erp` app (and future apps) use `@repo/react-core` consistently, creating a unified user experience across all applications.

## Architecture Principles

### 1. Single Source of Truth

```
packages/
├── design-tokens/     # Design tokens (colors, spacing, typography)
├── react-core/        # Reusable React components & hooks
│   ├── components/    # UI components (Tier 1-4)
│   ├── hooks/         # Shared React hooks
│   └── utils/         # Utility functions
└── tsconfig/          # Shared TypeScript configurations

apps/
└── school-erp/        # Business logic only
    ├── domain/        # Domain models & schemas
    ├── features/      # Feature modules (thin wrappers)
    └── data/          # API layer & queries
```

### 2. Component Tier System

#### Tier 1: Primitives (Most Reusable)
- `Button`, `Input`, `Checkbox`, `Label`, `Switch`, `Textarea`
- Zero business logic, pure UI presentation
- Follow Radix UI composition patterns

#### Tier 2: Compositions
- `Card`, `Dialog`, `Alert`, `Badge`, `Avatar`, `Tabs`
- Combine primitives into common patterns
- Still no business logic

#### Tier 3: Complex Compositions
- `Form`, `Table`, `Calendar`, `Stepper`, `Command`
- May include internal state management
- Highly configurable via props

#### Tier 4: Shared Components
- `EmptyState`, `ConfirmDialog`, `StatusBadge`, `SearchInput`
- Common patterns used across features
- May have light domain awareness (status types, etc.)

### 3. Enhancement Over Extension

When the library component doesn't support a use case:

```
❌ WRONG: Create new component in school-erp
✅ CORRECT: Enhance library component to support use case
```

**Process:**
1. Identify the missing capability
2. Design a generic solution (not app-specific)
3. Add to `@repo/react-core` with proper typing
4. Use the enhanced component in the app

**Example: EmptyState Enhancement**

Before (limited API):
```typescript
interface EmptyStateProps {
  action?: { label: string; onClick: () => void };
}
```

After (flexible API):
```typescript
interface EmptyStateProps {
  action?: 
    | { label: string; onClick: () => void }  // Simple
    | { label: string; href: string }          // Link
    | React.ReactNode;                         // Custom
}
```

## Consumption Patterns

### 1. Direct Import from Library

```typescript
// ✅ CORRECT: Import from library
import { Button, Card, Input, EmptyState } from '@repo/react-core';

// ❌ WRONG: Create custom versions
import { MyButton } from '@/components/common/button';
```

### 2. Feature-Specific Wrappers (Domain Awareness)

When domain logic is needed, create thin wrappers in the app:

```typescript
// ✅ CORRECT: Thin wrapper with domain mapping
// src/features/enrollments/components/status-badge.tsx
import { StatusBadge as BaseStatusBadge, type StatusVariant } from '@repo/react-core';
import type { EnrollmentStatus } from '@/domain/enrollment';

const STATUS_VARIANT_MAP: Record<EnrollmentStatus, StatusVariant> = {
  PENDING: 'warning',
  ACTIVE: 'success',
  // ...
};

export function EnrollmentStatusBadge({ status }: { status: EnrollmentStatus }) {
  return (
    <BaseStatusBadge status={STATUS_VARIANT_MAP[status]}>
      {ENROLLMENT_STATUS_LABELS[status]}
    </BaseStatusBadge>
  );
}
```

### 3. Composition with Library Components

```typescript
// ✅ CORRECT: Compose library components
import { Card, CardHeader, CardTitle, CardContent, Button, Avatar } from '@repo/react-core';

export function EnrollmentCard({ enrollment }: Props) {
  return (
    <Card>
      <CardContent>
        <Avatar src={enrollment.student.photo}>
          <AvatarFallback>{getInitials(enrollment.student)}</AvatarFallback>
        </Avatar>
        <Button variant="outline" asChild>
          <Link href={`/enrollments/${enrollment.id}`}>View</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
```

## Design Token Integration

### CSS Variables

All components use CSS variables from `design-tokens`:

```css
:root {
  --primary: oklch(0.21 0.006 285.885);
  --primary-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --radius: 0.625rem;
  /* ... */
}
```

### Usage in Components

```typescript
// Components automatically use CSS variables
<Button className="bg-primary text-primary-foreground" />

// Semantic color classes
<Alert variant="destructive" /> // Uses --destructive
<Badge variant="secondary" />   // Uses --secondary
```

## When to Enhance vs. Wrap

### Enhance the Library When:
- Multiple apps need the capability
- The pattern is common/reusable
- No domain-specific logic required
- Improves accessibility or UX universally

### Create App Wrapper When:
- Domain-specific mapping is needed
- Business logic validation required
- App-specific default props
- Domain type constraints

## Component API Design Guidelines

### 1. Follow Radix UI Patterns

```typescript
// Use data-* attributes for state
<Button data-loading={isLoading} data-variant={variant} />

// Use asChild for composition
<Button asChild>
  <Link href="/dashboard">Go to Dashboard</Link>
</Button>
```

### 2. Prefer Props over Children for Simple Cases

```typescript
// ✅ Simple label
<EmptyState
  title="No enrollments"
  description="Create your first enrollment"
  action={{ label: 'Create', onClick: handleCreate }}
/>

// ✅ Complex content
<EmptyState
  title="No enrollments"
  action={<CustomActionComponent />}
>
  <CustomContent />
</EmptyState>
```

### 3. Expose Variants via CVA

```typescript
const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        destructive: 'bg-destructive text-destructive-foreground',
        outline: 'border border-input bg-background',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 px-3',
        lg: 'h-11 px-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);
```

## Hook Patterns

### 1. Shared Hooks in Library

```typescript
// packages/react-core/src/hooks/use-debounce.ts
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  // ...
}
```

### 2. Domain Hooks in App

```typescript
// apps/school-erp/src/features/enrollments/hooks/use-enrollment-permissions.ts
export function useEnrollmentPermissions() {
  const { user } = useAuth();
  // Domain-specific permission logic
}
```

## Testing Strategy

### Library Components
- Unit tests with Vitest
- Visual regression with Storybook
- Accessibility audits

### App Features
- Integration tests with domain data
- E2E tests for critical flows

## Migration Checklist

When refactoring existing code to use library components:

1. [ ] Identify all custom HTML elements (`<button>`, `<input>`, etc.)
2. [ ] Map to library equivalents (`Button`, `Input`, etc.)
3. [ ] Add `'use client'` directive if using hooks
4. [ ] Replace skeleton divs with `<Skeleton />` component
5. [ ] Use `Card` components for bordered containers
6. [ ] Apply proper variant props instead of custom classes
7. [ ] Use `asChild` pattern for Link/Button composition
8. [ ] Verify build passes with no type errors

## Summary

| Do | Don't |
|---|---|
| Import from `@repo/react-core` | Create duplicate components in app |
| Enhance library for new capabilities | Add one-off components in features |
| Use design tokens | Hardcode colors/spacing |
| Follow Radix composition patterns | Break accessibility |
| Create thin domain wrappers | Add business logic to library |
| Use CVA for variants | Use inline conditional classes |

---

*Last Updated: January 2026*
