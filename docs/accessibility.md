# Accessibility

Accessibility is part of the component and page contract, not a separate layer. The starter uses
Reka UI for focus and keyboard behavior, native labels and controls where possible, semantic tokens
with checked contrast, and automated axe scans for the primary flows.

Automated checks are necessary but not sufficient. Use the manual checklist below for changes that
affect interaction, layout, motion, or color.

## What is implemented

### Page structure and navigation

- `DefaultLayout` provides a visible-on-focus **Skip to content** link.
- The main landmark has `id="main-content"` and `tabindex="-1"`, so the skip link moves focus to it.
- The header navigation has the accessible name `Main navigation`.
- The document title updates from route metadata.
- The not-found page has a clear heading and a keyboard-accessible link home.

### Focus

- Shared controls use visible focus rings built from `--ring`.
- The theme trigger and menu items have visible focus treatment.
- Dialog triggers receive focus back when the dialog closes with Escape or the close button.
- Focus is trapped inside an open dialog.
- The skip link becomes visible when focused and moves focus to the main content.

### Dialogs

`Dialog` sets `aria-modal="true"`, renders a labeled title, and provides a close button named `Close`.
Reka UI manages the modal layer, Escape handling, focus trapping, and focus restoration. When no
description is provided, the title is also exposed as a screen-reader-only description.

### Forms and labels

- `Field` associates a label with the control through `for`/`id`.
- Descriptions and errors are wired through `aria-describedby`.
- Errors use `role="alert"` and replace the description while present.
- `required` is exposed through the `Field` slot and sets the native required attribute on
  `Input`/`Textarea`.
- Invalid controls set `aria-invalid`.
- Checkbox and Switch render labels associated with their controls and support an `ariaLabel`
  fallback when no visible label is used.
- Icon-only buttons require an `aria-label`.

### Color and contrast

- Components consume semantic tokens rather than raw palette values.
- Light and dark foreground/background pairs are chosen for WCAG AA text contrast.
- The `--success` (light), `--warning` (light), and `--input` tokens were adjusted after contrast
  measurement.
- Focus rings and control borders use dedicated tokens so they remain visible in both themes.

Re-check contrast whenever a token or component state changes. See [Theming](theming.md#contrast-and-accessibility).

### Motion

- Skeleton pulse and button spinner animations are disabled under `prefers-reduced-motion: reduce`.
- Toast transitions are disabled under reduced motion through Sonner's reduced-motion behavior.
- Avoid adding non-essential motion without a reduced-motion fallback.

### Toasts

- `AppToaster` renders Sonner's live region and accessible toast markup.
- The close button has an accessible name and a target of at least 24×24 pixels.
- Toast colors follow the semantic theme, including light/dark synchronization.
- Error descriptions remain available as text, not color alone.

## Automated checks

`e2e/a11y.spec.ts` runs axe-core with these tags:

- `wcag2a`
- `wcag2aa`
- `wcag21a`
- `wcag21aa`
- `wcag22aa`

It scans:

- Home page in light mode.
- Home page in dark mode.
- Not-found page.
- An open dialog.
- A toast on the optional-modules fixture.

Additional Playwright specs verify focus visibility, focus trapping and restoration, the skip link,
theme persistence, responsive layout, reduced motion, and toast semantics.

## Manual checklist

Use this when changing UI behavior:

- [ ] Tab through the page from the browser chrome. Is the order logical?
- [ ] Is the skip link the first focusable element, and does it move focus to main content?
- [ ] Is every interactive element reachable and visibly focused?
- [ ] Do icon-only controls have an accessible name?
- [ ] Are form controls labeled, with descriptions and errors announced?
- [ ] Does a required field expose its required state to assistive technology?
- [ ] Does Escape close a dialog, and does focus return to the trigger?
- [ ] Can the dialog be completed with the keyboard alone?
- [ ] Do menus open, move, select, and close with the keyboard?
- [ ] Are status changes and errors conveyed by text, not color alone?
- [ ] Does the layout reflow at 320px without horizontal scrolling?
- [ ] Does the page remain usable at 200% zoom?
- [ ] Is content readable in both light and dark themes?
- [ ] Does reduced motion remove non-essential animation?
- [ ] Are toasts announced and dismissible with the keyboard?
- [ ] Are decorative icons hidden from assistive technology?

Test with more than one input method. A quick pass with a screen reader such as NVDA, JAWS, or
VoiceOver is recommended for significant navigation or dialog changes.

## Known limitations

- Automated axe scans cover selected states, not every page or interaction.
- No formal WCAG audit, VPAT, or screen-reader certification is included.
- Third-party Reka UI and Vue Sonner behavior is relied on for focus, menus, and live regions;
  review updates to those libraries.
- Color contrast checks cover the starter's tokens and demo states. New feature colors must be
  checked separately.
- Browser zoom, high-contrast mode, and platform-specific assistive technology require manual
  verification.

See [Design system](design-system.md) for component conventions and [Testing](testing.md) for the
commands that run the automated checks.
