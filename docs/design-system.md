# Design System

## Overview

The design system combines Vue UI primitives, Reka UI behavior, and semantic Tailwind utilities.
Pages compose these primitives, while the theme store applies the selected appearance across the
application.

## Design Tokens

[main.css](../src/styles/main.css) owns the primitive OKLCH color scales, type, spacing, radius, and
shadow values. Semantic roles map to those primitives in `:root` and `.dark`. Tailwind’s
`@theme inline` exposes live CSS variables as utilities.

Use semantic utilities for component colors. Pair each fill with the text role tested
against it. Check contrast in both themes and in interactive states.

| Role                             | Use                                                                                     |
| -------------------------------- | --------------------------------------------------------------------------------------- |
| `background` / `foreground`      | Page canvas and default text                                                            |
| `card` / `card-foreground`       | Raised content and its default text                                                     |
| `muted` / `muted-foreground`     | Subdued fills and secondary text                                                        |
| `primary`, `secondary`, `accent` | Main actions, supporting actions, and highlights. Pair with the matching `-foreground`. |
| `success`, `warning`             | Status fills paired with the matching `-foreground`. Include visible status text.       |
| `border`, `input`, `ring`        | Structural dividers, control boundaries, and visible keyboard focus                     |

Vue uses `card` for persistent panels and `popover` for floating panels. Use
`popover-foreground` for their text and `overlay` for a modal scrim. Use
`destructive-foreground` on a destructive fill and `text-destructive` for error text
on a neutral surface. Vue also pairs `info` with `info-foreground`.

## Typography and Layout

Use system font stacks, semantic size and line-height tokens, and heading levels that
reflect the content structure. Follow the starter's spacing, radius, and shadow scales
to express grouping and elevation.

Vue maps system sans and monospace stacks and type-specific line heights in
`main.css`. Use `text-sm` or `text-base` for body copy.

## UI Components

Import primitives and button variants from
[`@/shared/components/ui`](../src/shared/components/ui/index.ts).

| Component                 | API and Use                                                                                                                                                                                                                                                          |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                  | Variants are `primary`, `secondary`, `outline`, `ghost`, `destructive`, and `link`. Sizes are `sm`, `md`, `lg`, and `icon`. Defaults to a button of type `button`. `loading` disables it and sets `aria-busy`. Use `buttonVariants()` for links styled like buttons. |
| `Card`                    | Optional `title` and `description`, with default, `header`, and `footer` slots.                                                                                                                                                                                      |
| `Badge`                   | Text status with `neutral`, `primary`, `success`, `warning`, `destructive`, and `outline` variants.                                                                                                                                                                  |
| `Input`, `Textarea`       | String `v-model`, `invalid`, `disabled`, and native `required`. Input defaults to text. Textarea defaults to four rows.                                                                                                                                              |
| `Field`                   | Label and optional help or error text. Pass scoped slot values to the input for ID, description, validity, and required state.                                                                                                                                       |
| `Checkbox`, `Switch`      | Boolean `v-model`, visible `label`, optional description, and `disabled`. Use `ariaLabel` when there is no visible label.                                                                                                                                            |
| `Dialog`                  | `v-model:open`, required title, optional description, and `trigger`, default, and `footer` slots. Reka UI handles focus trapping, Escape, and focus return.                                                                                                          |
| `Tooltip`                 | Required `content`, optional `side` and `delayDuration`, and a trigger slot. Keep an accessible name on the trigger.                                                                                                                                                 |
| `Skeleton`, `ThemeToggle` | A decorative loading shape sized by utility classes and the layout’s Pinia-backed Light, Dark, and System menu.                                                                                                                                                      |

```vue
<Field v-slot="{ id, describedBy, invalid, required }" label="Email" required>
  <Input
    :id="id"
    v-model="email"
    type="email"
    :aria-describedby="describedBy"
    :invalid="invalid"
    :required="required"
  />
</Field>
```

`Field` generates an ID if you omit one. When an error is present, it renders the error as an alert
in place of the visible description. The slot's `describedBy` points to the message currently
rendered. Keep essential instructions available in both states.

## Theming

The inline head script in [index.html](../index.html) reads `vue-starter-theme` and sets the initial
appearance before Vue starts. [The theme store](../src/stores/theme.ts) uses the same key, falls
back to `system` for invalid or unavailable storage, and applies the resolved theme through the
`.dark` class, `data-theme`, and `color-scheme` on `<html>`. System mode reacts to OS changes.
Explicit light and dark selections stay fixed.

The default bootstrap calls `initialize()`. Custom applications that initialize the store directly
can use `dispose()` on teardown to remove the media-query listener. Keep the head script and store
aligned if the storage key or preference rules change.

## Accessibility

Use native element semantics and disabled states where supported. Give controls
visible labels, name icon-only actions, and associate help or errors with the
control. Use text to communicate invalid or status states alongside color, and
keep keyboard focus visible.

`DefaultLayout` provides a skip link and main landmark. Reka UI provides dialog and
menu focus behavior. Decorative icons use `aria-hidden`. The button spinner and
Skeleton pulse respect reduced motion.

For UI changes, check keyboard order, focus indicators, form associations, and
contrast in both themes. Check reflow at narrow widths and high zoom, and respect
reduced-motion preferences. Include assistive technology checks for navigation
or interaction changes.

Playwright and axe cover selected Chromium flows. For dialogs, verify Escape and focus return.
For toasts, check dismissal.

## Customization

Update semantic roles in both `:root` and `.dark` first. Use component-specific tokens only when a
shared role does not fit. Keep new reusable primitives in `src/shared/components/ui/`, export them
from `index.ts`, and add behavior checks where appropriate.
