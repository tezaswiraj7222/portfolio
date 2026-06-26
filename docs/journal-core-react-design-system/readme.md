# react-core

Enterprise React component library monorepo with design tokens, utilities, and primitives.

## Packages

| Package | Description |
|---------|-------------|
| `@repo/react-core` | Main component library with utilities and hooks |
| `@repo/design-tokens` | Design tokens (CSS variables, TypeScript constants) |
| `@repo/tsconfig` | Shared TypeScript configurations |

## Apps

| App | Description |
|-----|-------------|
| `@repo/docs` | Storybook documentation |

## Getting Started

### Prerequisites

- Node.js >= 20.0.0
- pnpm >= 9.0.0

### Installation

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Start Storybook development
pnpm storybook
```

### Development

```bash
# Start development mode (watches all packages)
pnpm dev

# Run type checking
pnpm typecheck

# Run linting
pnpm lint

# Run tests
pnpm test
```

## Usage in Consumer Apps

### Installation

```bash
pnpm add @repo/react-core @repo/design-tokens
```

### Setup

1. Import design tokens CSS in your global styles:

```css
/* globals.css */
@import "@repo/design-tokens/css";
@import "tailwindcss";
```

2. Use components and utilities:

```tsx
import { Button } from '@repo/react-core/components';
import { cn, DateUtil } from '@repo/react-core/utils';
import { useLocalStorage } from '@repo/react-core/hooks';

function App() {
  const [theme, setTheme] = useLocalStorage('theme', 'light');

  return (
    <div className={cn('min-h-screen', theme === 'dark' && 'dark')}>
      <Button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
        Toggle Theme
      </Button>
      <p>Last login: {DateUtil.getRelativeTime(lastLogin)}</p>
    </div>
  );
}
```

## Architecture

```
react-core/
├── apps/
│   └── docs/              # Storybook documentation
├── packages/
│   ├── design-tokens/     # Style Dictionary tokens
│   │   ├── tokens/        # Source token JSON files
│   │   ├── scripts/       # Build scripts
│   │   └── src/           # Generated + exports
│   ├── react-core/        # Main component library
│   │   └── src/
│   │       ├── components/
│   │       ├── hooks/
│   │       └── utils/
│   └── tsconfig/          # Shared TypeScript configs
├── turbo.json             # Turborepo configuration
└── pnpm-workspace.yaml    # pnpm workspace config
```

## Publishing

This monorepo uses Changesets for version management:

```bash
# Create a changeset
pnpm changeset

# Version packages (CI usually does this)
pnpm version-packages

# Publish to npm
pnpm release
```

## Design Philosophy

This is an **internal React platform with UI surface**, not just a component library:

- **Single Package Export**: `@repo/react-core` with subpath exports for tree-shaking
- **Design Token Governance**: Style Dictionary as build-time compiler
- **Internal Package Pattern**: Source-based development, compiled dist for publish
- **Platform Support**: Web-first, with guards for SSR/React Native compatibility

## License

MIT
