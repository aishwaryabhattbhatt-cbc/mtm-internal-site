# MTM design-system package validation

Validation version: `0.1.0`

## Scope

Steps 9 and 10 validate the local handoff package for Dashboard, Reports, YourData, and Forecasting. This is a static design-contract review, not an ASP.NET implementation test or browser accessibility certification.

## Automated checks

| Check | Result | Evidence |
| --- | --- | --- |
| Portable token JSON parses | Pass | `design-tokens.json` |
| Token groups present | Pass | color, spacing, radius, border, elevation, font, typography |
| Canonical shell ownership is documented | Pass | `handoff-docs/DESIGN-SYSTEM.md`, `planning-docs/design-system-page-map.html`, `planning-docs/DESIGN-SYSTEM-HANDOFF-PLAN.md` |
| Approved page maps present | Pass | Dashboard, Reports, YourData, Forecasting |
| Active asset paths resolve | Pass | Font, SVG, report-cover, and preview references |
| Repeated UI has a component or page exception | Pass | Component index and block index in `handoff-docs/DESIGN-SYSTEM.md` |
| Local review links resolve | Pass | Plan, library, page map, package, tokens, and manifest |
| Product pages changed during Steps 8-10 | Pass | No application-page markup or behavior edits |
| Unsupported ASP.NET implementation included | Pass | None; implementation boundary is explicit |

## Component coverage

All approved reusable concepts now have a named contract in `handoff-docs/DESIGN-SYSTEM.md`.

| Coverage type | Status |
| --- | --- |
| Isolated visual specimen | Available for foundations, controls, labels, report cards/list, table, feedback, popover, and drawer anatomy |
| Canonical-page visual reference | Available for shell, navigation, account menu, chart panel, page footer actions, filters, and product blocks |
| Written reusable contract | Available for every component and block in the approved inventory |
| Production component runtime | Intentionally out of scope |

## Accessibility review

| Area | Result | Notes |
| --- | --- | --- |
| Native control intent | Pass | Checkbox/radio/table/details/disclosure relationships are documented |
| Focus contracts | Pass with implementation follow-up | Visible focus, modal restore, and Escape behavior are required; the prototype does not certify every implementation |
| Tabs | Pass with implementation follow-up | `tablist`, `tab`, panel, roving tabindex, and keyboard behavior are specified |
| Overlays | Pass with implementation follow-up | Modal versus non-modal behavior and focus ownership are explicit |
| Icon naming | Pass | Decorative and action-specific naming rules are documented |
| Live status | Pass | Toast/status and loading/error announcement rules are documented |
| Responsive semantics | Pass | Tables/lists, shell, drawers, and action regions have narrow-layout rules |
| Color contrast | Fail for product pills; pass for core text/action pairs | Adult `4.11:1`, Junior `3.36:1`, Newcomers `3.31:1` with white text; core pairs measure `4.61:1` or higher |

## Findings

### 1. Asset origin/licensing is incomplete

**Severity:** Non-blocking handoff risk

Roboto includes an OFL license. The repository does not include complete origin and ownership records for the MTM logo, SVG icons, avatar assets, and report imagery.

**Resolution:** Keep these assets local, document their roles, and require source/owner/license confirmation before external delivery.

### 2. Product-color white text fails normal-text contrast

**Severity:** Accessibility design decision required

Product pills use white text at caption size on the colored product fills. Measured contrast is Adult `4.11:1`, Junior `3.36:1`, and Newcomers `3.31:1`, below WCAG's `4.5:1` normal-text threshold. Core text/action pairs pass: black/white `21.00:1`, muted/white `4.95:1`, subtle/white `4.84:1`, placeholder/white `4.61:1`, and brand/white `5.59:1`.

**Resolution:** Keep the current palette unchanged until design approval, then either darken the product fills, use a compliant dark foreground, or add a bounded text treatment that preserves product meaning. Re-measure the selected treatment and update the token source, library, and manifest together.

### 3. Static library is not a component runtime

**Severity:** Expected boundary

The library does not ship a production component runtime or API behavior. Some compositions are shown only through canonical pages.

**Resolution:** Keep `handoff-docs/DESIGN-SYSTEM.md` as the concise index and use the visual library and approved pages as the implementation references.

### 4. No automated full-site accessibility audit is available

**Severity:** Non-blocking implementation check

Static inspection cannot prove all focus traps, announcement timing, touch target behavior, or assistive-technology output in a future application.

**Resolution:** Run keyboard and screen-reader acceptance testing on the implementation build.

## Resolved in this pass

- `index.html` is explicitly the canonical ApplicationShell markup source.
- Routed pages are explicitly local rendered shell copies, not competing sources.
- Every approved component and block now has a reusable contract, even when the visual example lives on a canonical product page.
- Portable tokens, CSS output, page maps, and assets have one documented relationship.
- The visual library, page maps, asset package, and validation report are separated by purpose.

## Step 10 conclusion

The documentation and package validation are complete. Step 11 governance is defined, but the package should not be called accessibility-complete until the product-pill contrast decision is approved and verified. Licensing provenance and implementation accessibility testing remain documented follow-ups.
