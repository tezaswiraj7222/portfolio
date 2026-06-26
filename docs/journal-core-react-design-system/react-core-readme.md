# @repo/react-core

Enterprise React component library with utilities, hooks, and primitives.

## Overview

This package provides:
- **Components**: Accessible, themeable UI components based on Radix primitives
- **Utilities**: Type-safe utility functions (cn, DateUtil, StringUtil, ArrayUtil)
- **Hooks**: Reusable React hooks (useLocalStorage, useMediaQuery, useDebounce)

## Installation

```bash
pnpm add @repo/react-core
```

## Usage

### Components

```tsx
import { Button } from '@repo/react-core/components';

function App() {
  return (
    <Button variant="primary" size="lg">
      Click me
    </Button>
  );
}
```

### Utilities

```tsx
import { cn, DateUtil, StringUtil } from '@repo/react-core/utils';

// Merge Tailwind classes
const className = cn('px-4 py-2', isActive && 'bg-primary');

// Format dates
const formatted = DateUtil.format(new Date()); // '28 Dec 2025'
const relative = DateUtil.getRelativeTime(new Date(Date.now() - 3600000)); // '1 hour ago'

// String operations
const initials = StringUtil.getInitials('John Doe'); // 'JD'
const slug = StringUtil.toSlug('Hello World!'); // 'hello-world'
```

### Hooks

```tsx
import { useLocalStorage, useMediaQuery, useDebounce } from '@repo/react-core/hooks';

function App() {
  // Persisted state
  const [theme, setTheme] = useLocalStorage('theme', 'light');

  // Responsive design
  const isMobile = useMediaQuery('(max-width: 768px)');

  // Debounced search
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
}
```

## Subpath Exports

For optimal tree-shaking, use subpath imports:

```tsx
import { Button } from '@repo/react-core/components';
import { cn } from '@repo/react-core/utils';
import { useLocalStorage } from '@repo/react-core/hooks';
```

## Dependencies

This package requires the following peer dependencies:
- `react` ^18.0.0 || ^19.0.0
- `react-dom` ^18.0.0 || ^19.0.0
- `tailwindcss` ^4.0.0 (optional)

## Design Tokens

Components are styled using CSS variables from `@repo/design-tokens`. Import the CSS in your app:

```css
@import "@repo/design-tokens/css";
@import "tailwindcss";
```

## Platform Support

- ✅ Next.js (App Router)
- ✅ Vite/React
- ✅ Create React App
- ⚠️ React Native (utilities only, components are Web-only)

Note: `useLocalStorage` and UI components require a browser environment.
