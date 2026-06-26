# @repo/design-tokens

Production-grade design tokens for the enterprise React component library. Built with [Style Dictionary](https://styledictionary.com/) following a 3-layer architecture.

## Architecture

This package implements a robust 3-layer token architecture:

```
┌─────────────────────────────────────────────────────────┐
│                    CONSUMPTION LAYER                     │
│        Tailwind CSS Preset / CSS Custom Properties       │
├─────────────────────────────────────────────────────────┤
│                    SEMANTIC LAYER                        │
│     Light Theme / Dark Theme (theme-aware mappings)      │
├─────────────────────────────────────────────────────────┤
│                   PRIMITIVES LAYER                       │
│   Colors / Spacing / Typography / Radius / Shadows /     │
│   Z-Index / Motion / Layout                              │
└─────────────────────────────────────────────────────────┘
```

### Layer 1: Primitives

Raw design values that define the visual building blocks. These are **never used directly in components**.

- **Colors**: Neutral, Primary, Success, Warning, Error, Info palettes (50-950 scales)
- **Spacing**: 4px-based spacing system (0-32 scale)
- **Typography**: Font families, sizes, weights, line heights, letter spacing
- **Radius**: Border radius scale (none → full)
- **Shadows**: Elevation system (none → 2xl + inner)
- **Z-Index**: Layering scale (hide → toast)
- **Motion**: Animation durations and easing functions
- **Layout**: Sidebar, header, page, container dimensions

### Layer 2: Semantic Themes

Theme-aware tokens that map semantic names to primitive values. Supports **light** and **dark** modes.

- **Surface**: background, primary, secondary, tertiary, elevated, inverse
- **Text**: primary, secondary, tertiary, disabled, inverse, link
- **Border**: default, subtle, strong, focus, disabled
- **Action**: primary, secondary, ghost, destructive (with states)
- **Status**: success, warning, error, info, neutral (with bg, text, icon variants)
- **Input**: background, border, text, placeholder
- **Components**: table, sidebar, header, card, modal, toast, badge, avatar, skeleton

### Layer 3: Consumption

How tokens are consumed in applications:

- **CSS Custom Properties**: Import `@repo/design-tokens/css` for raw CSS
- **Tailwind Preset**: Use `@repo/design-tokens/tailwind-preset` for Tailwind v4
- **TypeScript**: Import typed token constants from `@repo/design-tokens`

## Installation

```bash
pnpm add @repo/design-tokens
```

## Usage

### CSS Custom Properties

```tsx
// In your app's entry point or layout
import '@repo/design-tokens/css';

// Use tokens directly
const styles = {
  backgroundColor: 'var(--surface-background)',
  color: 'var(--text-primary)',
  borderColor: 'var(--border-default)',
};
```

### Tailwind CSS v4

```ts
// tailwind.config.ts
import { designTokensPreset } from '@repo/design-tokens/tailwind-preset';

export default {
  presets: [designTokensPreset],
  // ... rest of config
};
```

Then use in your components:

```tsx
<div className="bg-surface-background text-text-primary border-border-default">
  <button className="bg-action-primary-default hover:bg-action-primary-hover text-action-primary-text">
    Primary Action
  </button>
</div>
```

### TypeScript

```tsx
import {
  colorTokens,
  spacingTokens,
  lightThemeTokens,
  darkThemeTokens,
  cssVar,
} from '@repo/design-tokens';

// Access raw primitive values
console.log(colorTokens['--color-primary-500']); // '#3b82f6'

// Access semantic tokens
console.log(lightThemeTokens['--surface-background']); // '#f8fafc'

// Helper for CSS variable usage
const style = { background: cssVar('surface-background') }; // 'var(--surface-background)'
```

## Theming

The tokens support automatic theme switching via CSS:

```tsx
// Light theme (default)
<html>

// Dark theme - either method works
<html data-theme="dark">
<html class="dark">
```

## Token Naming Convention

### Primitives

```
--{category}-{name}-{variant}

Examples:
--color-primary-500
--spacing-4
--font-size-lg
--radius-md
--shadow-lg
--duration-normal
--easing-default
```

### Semantic Tokens

```
--{concept}-{variant}[-{state}]

Examples:
--surface-background
--text-primary
--action-primary-default
--action-primary-hover
--status-success-bg
--input-border-focus
```

## Development

### Building Tokens

```bash
# Generate CSS and TypeScript from token source files
pnpm run tokens

# Full build (tokens + bundle)
pnpm run build

# Watch mode
pnpm run dev
```

### Token Source Files

```
tokens/
├── primitives/
│   ├── colors.json      # Color palettes
│   ├── spacing.json     # Spacing scale
│   ├── typography.json  # Font definitions
│   ├── radius.json      # Border radius
│   ├── shadows.json     # Elevation system
│   ├── z-index.json     # Layering
│   ├── motion.json      # Durations & easing
│   └── layout.json      # Layout constants
└── themes/
    ├── light.json       # Light theme mappings
    └── dark.json        # Dark theme mappings
```

### Generated Output

```
src/generated/
├── tokens.css       # All CSS custom properties
├── primitives.ts    # Typed primitive exports
└── semantic.ts      # Typed theme exports

dist/
├── index.js         # Main bundle
├── index.d.ts       # TypeScript definitions
├── tailwind-preset.js
├── tailwind-preset.d.ts
└── tokens.css       # CSS bundle
```

## Design Principles

1. **Single Source of Truth**: All tokens defined in `tokens/*.json` files
2. **Never Modify CSS Directly**: Always edit source JSON files
3. **Semantic Over Primitive**: Components use semantic tokens, not primitives
4. **Theme Agnostic Components**: Components work in any theme automatically
5. **Type Safety**: All tokens are fully typed with TypeScript

## Extending

To add new tokens:

1. Edit the appropriate JSON file in `tokens/`
2. For new semantic tokens, update both `light.json` and `dark.json`
3. Run `pnpm run tokens` to regenerate
4. Update `tailwind-preset.ts` if needed for Tailwind integration

## License

MIT
