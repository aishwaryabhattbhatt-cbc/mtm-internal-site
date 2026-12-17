# MTM design system

## Sources of truth

| Need | Use |
| --- | --- |
| Shared shell | `../index.html` for markup, `../reports.css` for layout and behavior styling |
| Tokens | `../tokens.css` for the site; `../design-tokens.json` for platform-neutral values |
| Typography | `TYPOGRAPHY.md` |
| Components and states | `design-system-library.html` |
| Page compositions and exceptions | `../planning-docs/design-system-page-map.html` |
| Assets | `../public/assets/` |
| Validation | `../VALIDATION-REPORT.md` |

## Core rules

- Reuse the `../index.html` shell on every page; keep page-specific content outside it.
- Use locally hosted Roboto for UI text and Source Serif 4 for the app-shell page title only.
- Use complete typography recipes from `../tokens.css`; do not invent component-specific sizes.
- Use `rem` for dimensions, spacing, typography, and breakpoints.
- Use semantic tokens instead of hard-coded visual values.
- Keep primary, secondary, icon-button, and tab behavior consistent with the visual library.
- Keep product data, API behavior, routing, and application state outside the design system.
- Keep the 12/6/4-column grid and responsive behavior aligned with the approved shell.

The Source Serif 4 shell-title decision supersedes the earlier Roboto-only
guidance in the Step 8 planning documents.

## Reuse

1. Start in `design-system-library.html` and find the matching component, state, or foundation.
2. Check `../planning-docs/design-system-page-map.html` for the approved page reference and any documented exception.
3. Copy the existing semantic HTML intent and accessibility behavior, not page-specific business data.
4. Use tokens and existing assets; do not add a second implementation of the same pattern.

Common reusable elements are shell/navigation, buttons, language selector, tabs, search, filters, pills/tags, report cards/list items, tables, states, popovers, drawers, and page-action groups.

## Accessibility

- Prefer native HTML controls.
- Preserve visible focus, accessible names, labels, and keyboard behavior.
- Use `aria-current`, `aria-pressed`, `aria-expanded`, and selected states where they apply.
- Modal overlays trap and restore focus and close with Escape.
- Tabs, suggestions, tables, forms, and status messages keep their required semantics.
- Do not use color alone to communicate state.
- Decorative icons and images use empty alternative text.

## Changes

Use this lightweight process for system changes:

1. **Propose** — identify the need, affected pages, and whether this is a new item, extension, or exception.
2. **Review visually** — show default and affected states in the local reference.
3. **Review accessibility** — check keyboard, focus, naming, contrast, responsive behavior, and status announcements.
4. **Approve and version** — record the accepted change and use a patch, minor, or major version increase.
5. **Migrate** — update the canonical references, affected pages, and any migration note together.

Promotion does not promote page-specific code into the system automatically. An item becomes reusable only after a clear second use or an approved global-shell/control need.

Publishing, pushing, deployment, and external handoff require separate approval.

## Versioning

- Patch: correction with no intended visual or behavior change.
- Minor: compatible new component, block, variant, token, or asset.
- Major: renamed/removed token, changed contract, or breaking visual/behavior change.

Current package: `1.0.0` review.

Migration from `0.1.0`: the four `--color-product-*` values use the approved
darker fills for white-text contrast. Update consumers that copied the former
hex values to use the shared tokens or the corresponding portable tokens.
