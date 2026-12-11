# Design System

The design system provides reusable Vue primitives built on Reka UI and styled with semantic
Tailwind tokens. Components own interaction, accessibility behavior, and visual conventions; pages
compose them.

For token layers, theme modes, Tailwind mapping, and customization, see [Theming](theming.md).

## Principles

- **Semantic over literal.** Use `bg-background`, `text-muted-foreground`, and `border-border`
  rather than `bg-slate-50` or `text-emerald-600`.
- **One source of truth.** Theme values live in `src/styles/main.css`. Components do not own color
  values.
- **Themeable by default.** Light, dark, and system modes share the same token names.
- **Accessible interactions.** Focus rings, disabled states, labels, and keyboard behavior are part
  of each component.
- **Small surface area.** Add components only when a screen needs them.

## Importing components

Components live in `src/shared/components/ui/` and are exported from `index.ts`.

```ts
import { Badge, Button, Card, Dialog, Field, Input } from '@/shared/components/ui'
```

`buttonVariants`, `ButtonVariant`, and `ButtonSize` are exported from the same entry point.

## Components

### Button

```vue
<Button variant="primary" size="md" @click="save">Save</Button>
<Button variant="destructive" :loading="saving">Delete</Button>
<Button variant="ghost" size="icon" aria-label="Settings">
  <Settings aria-hidden="true" />
</Button>
```

| Prop       | Type                                                              | Default   |
| ---------- | ----------------------------------------------------------------- | --------- |
| `variant`  | `primary \| secondary \| outline \| ghost \| destructive \| link` | `primary` |
| `size`     | `sm \| md \| lg \| icon`                                          | `md`      |
| `type`     | `button \| submit \| reset`                                       | `button`  |
| `loading`  | `boolean`                                                         | `false`   |
| `disabled` | `boolean`                                                         | `false`   |

`loading` disables the button and sets `aria-busy`. A decorative spinner is added before the slot
content, so keep a stable text label in the slot. The spinner stops animating under reduced motion.

`buttonVariants()` returns the same classes for links that need button styling:

```ts
import { buttonVariants } from '@/shared/components/ui'

const classes = buttonVariants({ variant: 'outline', size: 'sm' })
```

```vue
<RouterLink to="/reports" :class="classes">Reports</RouterLink>
```

### Input and Textarea

```vue
<Input v-model="email" type="email" placeholder="you@example.com" />
<Textarea v-model="message" :rows="5" />
```

| Prop       | Input                    | Textarea              |
| ---------- | ------------------------ | --------------------- |
| `v-model`  | `string`                 | `string`              |
| `type`     | `string`, default `text` | Not applicable        |
| `rows`     | Not applicable           | `number`, default `4` |
| `invalid`  | `boolean`                | `boolean`             |
| `disabled` | `boolean`                | `boolean`             |
| `required` | `boolean`                | `boolean`             |

Invalid controls set `aria-invalid` and use the destructive border/ring treatment. `required` sets
the native required attribute. Pair both with `Field` for labels and descriptions.

### Field

`Field` connects a label, optional description, and optional error message to a control through a
scoped slot.

```vue
<Field
  v-slot="{ id, describedBy, invalid, required }"
  label="Email address"
  description="We never share your email."
  :error="errors.email"
  required
>
  <Input
    :id="id"
    v-model="email"
    :aria-describedby="describedBy"
    :invalid="invalid"
    :required="required"
  />
</Field>
```

| Prop          | Type      | Default   |
| ------------- | --------- | --------- |
| `label`       | `string`  | Required  |
| `description` | `string`  | —         |
| `error`       | `string`  | —         |
| `id`          | `string`  | Generated |
| `required`    | `boolean` | `false`   |

Slot props:

- `id` — use on the control.
- `describedBy` — pass to `aria-describedby`.
- `invalid` — pass to the control's `invalid` prop.
- `required` — pass to the control's `required` prop.

When `required` is true, `Field` shows a decorative asterisk next to the label. The error message uses
`role="alert"`; when an error exists it replaces the description in the accessible description.

### Checkbox and Switch

```vue
<Checkbox v-model="accepted" label="Accept terms" description="Required to continue." />
<Switch v-model="notifications" label="Notifications" />
```

| Prop          | Type      | Default |
| ------------- | --------- | ------- |
| `label`       | `string`  | —       |
| `description` | `string`  | —       |
| `disabled`    | `boolean` | `false` |
| `ariaLabel`   | `string`  | —       |

Both use Reka UI and render a native button with `role="checkbox"` or `role="switch"`. They support
pointer activation and Space activation; native button behavior also supports Enter where applicable.
Disabled controls do not toggle. Use `ariaLabel` when no visible label is rendered.

### Dialog

```vue
<Dialog v-model:open="open" title="Edit profile" description="Update your public details.">
  <template #trigger>
    <Button>Edit</Button>
  </template>

  <ProfileForm />

  <template #footer>
    <Button variant="secondary" @click="open = false">Cancel</Button>
    <Button @click="save">Save</Button>
  </template>
</Dialog>
```

| Prop / slot    | Type      | Notes                                 |
| -------------- | --------- | ------------------------------------- |
| `v-model:open` | `boolean` | Controls visibility; default `false`. |
| `title`        | `string`  | Required accessible dialog title.     |
| `description`  | `string`  | Optional visible description.         |
| `trigger` slot | —         | Element that opens the dialog.        |
| default slot   | —         | Dialog body.                          |
| `footer` slot  | —         | Optional action row.                  |

Reka UI manages focus trapping, focus restoration, Escape handling, and the modal layer. The content
sets `aria-modal="true"`, uses `--card` and `--border`, and provides a close button labeled `Close`.
When no description is supplied, the title is also used as a screen-reader-only description.

### Tooltip

```vue
<Tooltip content="Copy to clipboard">
  <Button variant="ghost" size="icon" aria-label="Copy">
    <Copy aria-hidden="true" />
  </Button>
</Tooltip>
```

| Prop            | Type                             | Default  |
| --------------- | -------------------------------- | -------- |
| `content`       | `string`                         | Required |
| `side`          | `top \| right \| bottom \| left` | `top`    |
| `delayDuration` | `number`                         | `300`    |

Tooltips are supplementary. The trigger must still have an accessible name.

### Badge

```vue
<Badge>Draft</Badge>
<Badge variant="success">Active</Badge>
<Badge variant="destructive">Failed</Badge>
```

Variants: `neutral`, `primary`, `success`, `warning`, `destructive`, `outline`. The default is
`neutral`.

### Card

```vue
<Card title="Usage" description="Current billing period">
  <UsageChart />
  <template #footer>
    <Button size="sm">Manage</Button>
  </template>
</Card>
```

| Prop / slot   | Type     | Notes                                         |
| ------------- | -------- | --------------------------------------------- |
| `title`       | `string` | Optional heading.                             |
| `description` | `string` | Optional supporting text.                     |
| `header` slot | —        | Replaces the default title/description block. |
| default slot  | —        | Card body.                                    |
| `footer` slot | —        | Optional footer with a top border.            |

### Skeleton

```vue
<Skeleton class="h-4 w-48" />
```

Skeletons are decorative (`aria-hidden`) and inherit the muted background. Size them with utility
classes. The pulse animation is disabled under reduced motion. Provide a text or status alternative
for loading states that users must understand.

### ThemeToggle

`ThemeToggle` has no props. It reads and writes the theme store, so it must be mounted inside a
Pinia-enabled application. It is already mounted in `DefaultLayout`. See
[Theming: Theme toggle](theming.md#theme-toggle).

## Conventions

- **Focus:** use `focus-visible:ring-2 focus-visible:ring-ring` with
  `focus-visible:ring-offset-background`. Never remove focus indication without an equivalent.
- **Disabled:** use the `disabled` prop and disabled styles; disabled controls must not respond to
  pointer or keyboard activation.
- **Loading:** buttons expose `aria-busy` and are disabled while pending.
- **Spacing:** compose with Tailwind's token-driven spacing scale (`gap-2`, `p-6`, `space-y-4`).
- **Radius:** prefer `rounded-md` for controls, `rounded-lg` for menus, `rounded-xl` for cards and
  dialogs.
- **Icons:** import from `@lucide/vue`, size with `size-4`, and mark decorative icons
  `aria-hidden="true"`. Icon-only buttons still need `aria-label`.
- **Text:** body copy uses `text-sm` or `text-base`; secondary text uses `text-muted-foreground`.
- **Required fields:** expose `required` through `Field` and set it on the control.
- **Motion:** add `motion-reduce:animate-none` to non-essential animation.

## Adding a component

1. Check whether an existing component can be composed instead.
2. Use a Reka UI primitive for behavior that involves focus, keyboard navigation, or layering.
3. Build the visual layer with semantic utilities only.
4. Place the component in `src/shared/components/ui/` and export it from `index.ts`.
5. Cover the important interaction in `tests/unit/components/`.
6. Document the public API and variants in this file.
7. Review the accessibility checklist in [Accessibility](accessibility.md).

## Testing

- Unit and component behavior is covered in `tests/unit/components/`.
- Theme and design-token behavior is covered by the theme and bootstrap tests.
- Playwright verifies the skip link, theme persistence, dialog focus management, responsive layout,
  reduced motion, and toast accessibility.
- axe-core scans the home, not-found, dialog, and toast states in both themes.

Run `bun run test` and `bun run test:e2e`. See [Testing](testing.md) for details.

## Deferred components

Select, Popover, Tabs, and Accordion are listed in the technical specification but are not included
yet. Add them when a real screen needs them, following the same Reka UI + semantic token pattern.
