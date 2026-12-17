# MTM design-system package validation

Validation version: `1.0.0` review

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
| Color contrast | Pass for product fills with white text and core text/action pairs | Adult `4.53:1`, Junior `4.52:1`, Newcomers `4.55:1`, Census `4.53:1`; core pairs measure `4.61:1` or higher |

## Findings

### 1. Asset origin/licensing is incomplete

**Severity:** Non-blocking handoff risk

Roboto includes an OFL license. The repository does not include complete origin and ownership records for the MTM logo, SVG icons, avatar assets, and report imagery.

**Resolution:** Keep these assets local, document their roles, and require source/owner/license confirmation before external delivery.

### 2. Product-color white text contrast

**Status:** Resolved for the shared product fills

The approved darker fills with white text meet WCAG's `4.5:1` normal-text threshold: Adult `#0d78d2` at `4.53:1`, Junior `#ac52b7` at `4.52:1`, Newcomers `#1c8477` at `4.55:1`, and Census `#3f7e96` at `4.53:1`. Core text/action pairs pass: black/white `21.00:1`, muted/white `4.95:1`, subtle/white `4.84:1`, placeholder/white `4.61:1`, and brand/white `5.59:1`.

**Resolution:** The approved colors replace the earlier fills in the shared CSS and portable tokens. The library and active Reports variants use those shared tokens. Other accessibility and implementation checks remain open.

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

The product-pill contrast decision is implemented and its color pairs meet normal-text contrast. This does not certify the package as accessibility-complete: licensing provenance and implementation accessibility testing remain documented follow-ups.
