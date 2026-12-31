# Design System

## Overview

The design system combines Vue UI primitives, Reka UI behavior, and semantic Tailwind utilities.
Pages compose these primitives, while the theme store applies the selected appearance across the
application.

## Design Tokens

[main.css](../src/styles/main.css) owns the primitive OKLCH color scales, type, spacing, radius, and
shadow values. Semantic roles map to those primitives in `:root` and `.dark`. Tailwind’s
`@theme inline` exposes live CSS variables as utilities.

Use role pairs such as `bg-card` with `text-card-foreground` or `bg-primary` with
`text-primary-foreground`. `popover` covers floating surfaces, `overlay` covers modal scrims, and
`success`, `warning`, `info`, and `destructive` distinguish statuses. Use `border-input` for control
edges and `ring-ring` for focus.

## Typography

The UI uses system sans and monospace stacks from `--font-sans-stack` and `--font-mono-stack`.
Change the stacks or mapped type and line-height scales in `main.css`. Use `text-sm` or `text-base`
for body copy and `text-muted-foreground` for secondary text.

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

`DefaultLayout` provides a skip link and focusable main landmark. Controls use visible focus
treatment, and dialog and menu behavior builds on Reka UI. Decorative icons should be marked
`aria-hidden`, and icon-only controls need an accessible name. Keep status and form errors readable
as text. The button spinner and Skeleton pulse respect reduced motion.

For UI changes, check keyboard order and visible focus, dialog Escape and focus return, menu
controls, labels and errors, and toast dismissal when used. Review contrast in both themes, reflow
at narrow widths, zoom, and reduced motion. Playwright and axe cover selected flows in Chromium.
Check assistive technology manually when changing navigation or interaction.

## Customization

Update semantic roles in both `:root` and `.dark` first. Use component-specific tokens only when a
shared role does not fit. Keep new reusable primitives in `src/shared/components/ui/`, export them
from `index.ts`, and add behavior checks where appropriate.
