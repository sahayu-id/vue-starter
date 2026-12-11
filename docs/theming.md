# Theming

The starter is token-driven. CSS custom properties hold visual decisions, Tailwind CSS v4 exposes
those tokens as utilities, and components consume semantic roles instead of raw palette values.
Changing a theme means re-pointing tokens, not editing components.

## Token layers

All tokens live in `src/styles/main.css`.

### Primitive tokens

Primitives describe values without intent:

- Color scales such as `--neutral-50`, `--blue-600`, and `--emerald-700`.
- Typography stacks and sizes such as `--font-sans-stack` and `--font-size-sm`.
- Spacing, radius, and shadow values such as `--space-unit`, `--radius-md-value`, and
  `--shadow-sm-value`.

Primitives are building blocks for the semantic layer. Application code should not use them
directly.

### Semantic tokens

Semantic tokens describe roles:

| Token                | Purpose                              |
| -------------------- | ------------------------------------ |
| `--background`       | Page background                      |
| `--foreground`       | Default text                         |
| `--card`             | Raised surfaces                      |
| `--popover`          | Floating surfaces                    |
| `--primary`          | Primary actions and emphasis         |
| `--secondary`        | Secondary actions and quiet surfaces |
| `--muted`            | Subtle backgrounds                   |
| `--muted-foreground` | Secondary text                       |
| `--accent`           | Hover and highlight backgrounds      |
| `--destructive`      | Errors and destructive actions       |
| `--success`          | Positive status                      |
| `--warning`          | Caution status                       |
| `--info`             | Informational status                 |
| `--border`           | Default borders                      |
| `--input`            | Form control borders                 |
| `--ring`             | Focus rings                          |
| `--overlay`          | Modal scrims                         |

Most roles have a paired `-foreground` token for text placed on that surface, for example
`--primary-foreground` and `--card-foreground`. Pairing keeps contrast predictable in both themes.

The light theme maps semantic roles to light-appropriate primitives. The `.dark` class re-points the
same role names to dark-appropriate primitives. For example, `--success` is `--emerald-700` in light
mode and `--emerald-500` in dark mode, while `--input` uses `--neutral-500` in both themes for
control-edge contrast.

### Component tokens

Add a component-specific variable only when no semantic token expresses the decision. Introduce one
sparingly, document it next to the component, and define it for both themes.

## Tailwind integration

`src/styles/main.css` maps semantic tokens into Tailwind's theme with `@theme inline`:

```css
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-border: var(--border);
  --color-ring: var(--ring);
}
```

`inline` is required so utilities reference the live CSS variable rather than a resolved copy. That
is what allows runtime theme switching. The mapping produces utilities such as:

- `bg-background`, `text-foreground`
- `bg-card`, `text-card-foreground`
- `border-border`, `border-input`
- `ring-ring`, `bg-overlay`

Typography, spacing, radius, and shadow scales are mapped the same way, so `text-sm`, `p-4`,
`rounded-lg`, and `shadow-sm` follow the tokens.

Dark mode uses a class-based variant:

```css
@custom-variant dark (&:where(.dark, .dark *));
```

Prefer semantic tokens over `dark:` variants. Use `dark:` only for genuinely structural differences.

## Theme store

`src/stores/theme.ts` owns theme state:

```ts
import { useThemeStore } from '@/stores/theme'

const theme = useThemeStore()

theme.mode // 'light' | 'dark' | 'system'
theme.systemTheme // current system preference: 'light' | 'dark'
theme.resolvedTheme // applied theme: 'light' | 'dark'
theme.setMode('dark')
```

Behavior:

- `system` follows `prefers-color-scheme` and updates live when the OS preference changes while that
  mode is active.
- An explicit `light` or `dark` choice wins over the system preference.
- `setMode()` persists the choice under `vue-starter-theme`.
- Invalid or unavailable storage falls back to `system`.
- Applying a theme toggles the `dark` class, sets `data-theme`, and sets `color-scheme` on `<html>`.

`createApplication()` calls `initialize()` during bootstrap. If you use the store outside the default
bootstrap, call `initialize()` once to subscribe to system changes and `dispose()` when tearing the
application down. Tests use `dispose()` to remove the media-query listener.

## Avoiding a flash of the wrong theme

`index.html` contains a small inline script in `<head>` that reads the stored preference and applies
the resolved theme before first paint. The Vue store then takes over during bootstrap.

The script is intentionally framework-free. Keep its storage key and resolution rules in sync with
`src/stores/theme.ts`; importing the store from the head would delay execution and reintroduce the
flash.

## Theme toggle

`ThemeToggle` renders a Reka UI dropdown with Light, Dark, and System options. It is mounted in
`DefaultLayout`, reads and writes the theme store, and exposes an accessible name such as
`Theme: system`. The trigger icon reflects the resolved theme, while the label reflects the selected
mode.

See [Design system: ThemeToggle](design-system.md#themetoggle) for the component reference.

## Customize the theme

Prefer overriding semantic tokens over editing primitives. Create a stylesheet imported after the
base stylesheet:

```css
/* src/styles/overrides.css */
:root {
  --primary: oklch(0.55 0.2 300);
  --primary-foreground: oklch(1 0 0);
}

.dark {
  --primary: oklch(0.72 0.16 300);
  --primary-foreground: oklch(0.15 0.02 300);
}
```

```ts
// src/main.ts
import '@/styles/main.css'
import '@/styles/overrides.css'

import { bootstrap } from '@/app/bootstrap'

bootstrap()
```

Re-pointing semantic roles is usually enough. Editing primitive palettes changes the entire scale and
should be intentional.

## Add a token

1. Add a primitive value only if the semantic layer needs a new raw value.
2. Define the semantic token in `:root` and `.dark`.
3. Map it in `@theme inline` with a `--color-*` name.
4. Use the generated utility in components.
5. Check contrast in both themes and add E2E coverage when the token affects a public flow.

```css
:root {
  --brand: var(--blue-700);
}

.dark {
  --brand: var(--blue-300);
}

@theme inline {
  --color-brand: var(--brand);
}
```

## Contrast and accessibility

Foreground/background pairs are chosen to meet WCAG AA contrast. The following tokens were adjusted
after measurement:

- Light `--success` uses `--emerald-700`.
- Light `--warning` uses `--amber-600`.
- `--input` uses `--neutral-500` in both themes.

Re-check contrast whenever a token, component state, or theme changes. Automated axe checks cover
the public flows, but they do not replace manual review. See [Accessibility](accessibility.md) for
the automated and manual checks.

## Verification

- Theme behavior is covered by `tests/unit/stores/theme.spec.ts` and
  `tests/integration/bootstrap.spec.ts`.
- Playwright verifies switching, persistence, system preference changes, and focus visibility.
- axe scans the home, not-found, dialog, and toast states in both themes.

See [Testing](testing.md) for commands.
