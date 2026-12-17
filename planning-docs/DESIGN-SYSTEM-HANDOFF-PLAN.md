# MTM design-system handoff plan

## Problem

The built MTM pages share a recognizable visual system, but reusable UI is still expressed primarily as page-specific HTML, CSS, and JavaScript. An ASP.NET developer needs a clear, technology-neutral source of truth for foundations, components, blocks, behavior, accessibility, and assets without receiving an ASP.NET implementation from this work.

## Outcome

Produce a design-system handoff package that describes what to build and how it should look and behave, while leaving Razor, Blazor, MVC, controllers, state management, and .NET architecture to the developer.

## Delivery method

Work on **one numbered step at a time**. After each step:

1. Update this plan with a dated review section named `Step N review`.
2. Present the findings, proposed normalization decisions, and any files/artifacts created for review in that section.
3. Link every file changed for the step and every source file reviewed. Mark clearly which linked files changed and which are evidence only.
4. Explain what is system-wide, what is page-specific, and what remains unresolved.
5. End the section with `Approval requested` and the exact decisions the user is approving.
6. Use the approval prompt shown in Chat to approve, request changes, or reject the step.
7. Stop and wait for explicit user confirmation.
8. Incorporate requested revisions into that same step.
9. Move to the next step only after the user confirms.

Do not batch later steps or treat approval of one artifact as approval to proceed to the next.

## In scope

- Existing built pages and their approved interactions
- Design tokens and generated CSS
- Reusable primitives, components, patterns, and product-specific blocks
- Component anatomy, variants, states, responsive behavior, usage rules, and accessibility contracts
- Isolated visual references and page-to-component maps
- Asset inventory and handoff documentation

## Out of scope

- Creating ASP.NET, Razor Pages, MVC, or Blazor code
- Choosing a server-side component architecture
- Implementing APIs, persistence, authentication, or application state
- Replacing MTM's approved visual direction with Fluent UI or another library
- Redesigning page functionality unless a contradiction is discovered

## Step 1 review — Existing UI inventory

### Status

**Complete; approval required before Step 2.**

### Shared foundations found

- **Application shell:** sidebar, brand lockup, navigation, profile/logout, collapse control, mobile menu, fixed top bar, page title/icon, language selector, and 12-column grid overlay.
- **Global tokens:** locally hosted Roboto, 17 typography recipes, semantic color roles, spacing, radius, border, elevation, and shell/grid dimensions.
- **Shared interaction language:** blue selection and hover, white surfaces, neutral borders, black primary actions, rounded controls, and persistent shell geometry.

### Reusable candidates

#### Primitives and components

- Button and IconButton
- NavigationItem
- LanguageSelector
- SearchInput and SearchSuggestions
- Tabs
- Checkbox and Radio
- ProductPill, Tag, Filter, and IconLabel
- SegmentedControl and ToggleButtonGroup
- Toast/StatusMessage
- Drawer/Dialog and Popover
- EmptyState, ErrorState, HelperText, and FieldError
- DataTable and responsive data list
- Accordion/Details

#### Patterns

- Search, suggest, and select
- Open filter panel, choose filters, and display removable chips
- Select table rows and reveal contextual actions
- Open create and export action menus
- Modal dismissal with Escape and focus restoration
- Collapse desktop navigation into a mobile navigation drawer
- Persistent page action footer

#### Blocks

- ApplicationShell
- ReportsSearchAndFilterBlock
- ReportGrid/List
- ReportPreviewDrawer
- AskMTMPanel
- SavedDataGroup and SavedViewsTable
- ExportDrawer
- ForecastFilterBlock
- ForecastChartWorkspace
- ChartSettingsPopover
- AssumptionsDrawer and VideoDrawer

### Keep page-specific

- Report metadata and report-card content logic
- Ask MTM copy and response behavior
- Saved-data grouping and export details
- Forecast chart rendering, series semantics, and assumptions content

### Standardization issues found

1. **Three button families:** `action-button`, `preview-action`, and `support-button` overlap visually but have separate sizing, typography, padding, and disabled behavior.
2. **Four overlay treatments:** Report preview, export, assumptions, and videos use different semantics and focus-management approaches.
3. **Two filter implementations:** Reports and Forecasting express the same conceptual pattern but duplicate and diverge in container, chip, checkbox, and panel rules.
4. **Shared shell duplication:** page files repeat shell markup and behavior, while some global styles live in Reports-specific CSS.
5. **Inconsistent table roles:** YourData table cells mix caption and body-small treatments rather than following the shared list/table guidance.
6. **Incomplete feedback tokens:** error and destructive colors are hard-coded in page-specific CSS.
7. **Inconsistent overlay accessibility:** native and custom overlays provide different levels of focus trapping and focus restoration.
8. **Duplicated shell behavior:** navigation, profile, mobile menu, and related state are implemented separately in multiple page scripts.

### Proposed classification order for Step 2

1. Global system: shell, controls, feedback, selection, and overlays.
2. Shared content components: chips, cards, tables, and empty/error states.
3. Product blocks: Reports, YourData, and Forecasting.
4. Page-only composition and content.

### Evidence reviewed

- `index.html`
- `reports.html`, `reports.css`, `reports.js`
- `yourdata.html`, `yourdata.css`, `yourdata.js`
- `forecasting.html`, `forecasting.css`, `forecasting.js`
- `../tokens.css`
- `../handoff-docs/TYPOGRAPHY.md`

### Approval requested

Approve these decisions to unlock **Step 2 only**:

- [x] The listed shared components and patterns represent the current reusable UI.
- [x] The listed page-specific behavior remains outside the component system.
- [x] The eight issues are the correct standardization priorities.
- [x] Step 2 may define naming, ownership, canonical references, and exception rules.

**Revision applied:** Community and feedback functionality is excluded because it remains a Phase 2 variant. Step 1 is approved with this change.

## Step 2 review — Design-system taxonomy

### Status

**Complete; approval required before Step 3.**

### Artifact hierarchy

- **Foundation:** color, typography, spacing, radius, elevation, motion, grid, and accessibility baseline.
- **Primitive:** smallest reusable behavioral element with one responsibility and no product content.
- **Component:** styled reusable UI unit with anatomy, variants, states, and accessibility behavior.
- **Pattern:** repeatable interaction composed from components.
- **Block:** opinionated MTM composition for a concrete product use case.
- **Page:** one route assembled from blocks and page-only content.

### Naming rules

- Component names use purpose-based PascalCase: `AppShell`, `Button`, `IconButton`, `DataTable`.
- Variant dimensions use stable concepts: `tone`, `size`, `state`, `density`.
- Token paths describe semantics: `color.surface.default`, `space.4`, `type.control`.
- Block names describe the product function: `ReportsBrowser`, `SavedDataLibrary`, `ForecastWorkspace`.
- Do not use visual or implementation names such as “blue button,” “small filter,” “right drawer,” or ASP.NET-specific names.

### Canonical ownership

| Decision | Canonical reference | Rule |
| --- | --- | --- |
| Foundation tokens | `../tokens.css` | One semantic source owns each value. |
| Typography usage | `../handoff-docs/TYPOGRAPHY.md` and `../tokens.css` | Select recipes by purpose, not font size. |
| Global shell | `index.html` plus `reports.css` | The root page owns canonical shell markup; routed pages keep local rendered copies. |
| Search and filtering | Reports | Reports owns the common pattern; Forecasting may use a dense domain variant. |
| Tabs and data tables | YourData | Canonical interaction and responsive references. |
| Chart workspace | Forecasting | Page/domain-specific until another chart page requires reuse. |
| Overlay behavior | Future system contract | No page is canonical until consolidation defines one interaction contract. |
| Buttons | Future system contract | Reconcile action and preview controls before page CSS can become canonical. |

### Exception rule

An approved page may differ in layout, density, content, or domain behavior when the common contract would remove a required product distinction. Every exception must name the component, changed property, reason, affected pages, and whether it should become a future shared variant.

Example: Forecasting filters use a denser chart-specific arrangement. Treat this as a documented variant of the shared filter pattern, not a separate unnamed system.

### Approval requested

Approve these decisions to unlock **Step 3 only**:

- [x] The foundation, primitive, component, pattern, block, and page hierarchy is correct.
- [x] Purpose-based naming is the right shared vocabulary.
- [x] The canonical page ownership matches the approved designs.
- [x] Page differences must be documented as variants or exceptions.

**Revision applied:** Keep the system simple and usable. Avoid extra frameworks, speculative abstractions, or a large parallel token architecture.

**Typography correction:** On the internal site, use **Source Serif 4 only for the app-shell page title in the top bar**. Keep all other headings, card titles, body text, controls, labels, tables, and UI copy in **Roboto**. Add a dedicated `--font-page-title` token rather than changing the global heading font. The visual library includes the locally hosted Source Serif 4 variable font and OFL license; the current product token source remains unchanged until the approved typography implementation pass.

Use `-0.03125rem` tracking for the compact Source Serif 4 app-header title at all breakpoints. The tighter negative tracking used on the marketing site's large display headings is too strong at 1.25rem; do not apply it to this internal-app role.

Typography responsiveness: keep approved internal-app font sizes and compact page-title tracking stable across breakpoints and expressed in `rem`; make layout, grid spans, tables, drawers, and action groups responsive.

## Step 3 review — Simple token model

### Status

**Complete; approval required before Step 4.**

### Recommendation

Keep `../tokens.css` as the primary source of truth for now. Do not introduce a new design-token framework, generator, or wholesale rename. The developer handoff can document a small public token API and export it later only if the ASP.NET team needs machine-readable values.

### What Step 3 will produce

- A clearer `../tokens.css` with two visible sections: **developer-facing semantic tokens** and **internal recipe primitives**.
- A short token guide explaining which tokens developers may use directly and which values only support the 17 typography recipes.
- A small approved cleanup list: eight unused declarations to remove, a limited set of duplicate roles to consolidate, and missing accessibility/state roles to add.
- A before/after token inventory and visual regression check. No visual or accessibility change is approved by the plan itself.

### Token cleanup sequence

| Pass | Decision | Result |
| --- | --- | --- |
| 1. Audit | Trace every declaration through `reports.css`, `yourdata.css`, and `forecasting.css`, including references inside type recipes. | Distinguish public tokens, internal primitives, product/domain values, one-off geometry, and truly unused declarations. |
| 2. Accessibility | Test actual foreground/background combinations and control boundaries against WCAG targets. | Approved text, focus, product-badge, placeholder, border, and error pairs. |
| 3. Dead-token cleanup | Remove only declarations with no reachable use. | Fewer confusing choices without removing a working visual decision. |
| 4. Safe consolidation | Merge exact or near-exact duplicates only when the visual result remains unchanged or is explicitly approved. | Fewer duplicate font sizes and low-value radius/border roles. |
| 5. Missing semantics | Add only values required by real UI states. | Semantic error, accessible focus/control-boundary, and a small motion set. |
| 6. Validation | Compare approved pages and document remaining intentional exceptions. | No regression in the shell, reports, YourData, or Forecasting. |

### Current token inventory

| Family | Current declarations | Plan |
| --- | ---: | --- |
| Color | 39 | Document only the internal blue roles actually used: brand `#1659f3`, surface hover `#eff7ff`, border accent `#dcecfd`, and border hover `#7aa7dd`. |
| Space | 15 | Keep the 0–3rem scale and genuinely shared shell geometry; remove unused geometry aliases. |
| Radius | 10 | Review near-duplicates and target a small semantic set only if the visual difference is not meaningful. |
| Border width | 2 | Keep. |
| Shadow | 7 | Keep unless exact duplicates are found. |
| Typography | Consolidate and complete the body scale | Merge Account Name into Navigation, Card Title into Body Large, Caption into Body Small, and Helper into Message. Remove Toolbar and add Body Medium for a clear Small / Medium / Large body scale. |

Total: **145 declarations**. **137 are reachable** from the current page CSS; **8 are currently unused**.

### Token decisions

Approved: change `--color-text-strong` from navy `#15233b` to neutral dark grey `#202020`, then remove the duplicate `--color-text-dark`. Keep `--color-text-primary` as true black for page and report content.

- `--color-text-primary` — `#000`, highest-emphasis content
- `--color-text-strong` — `#202020`, navigation, controls, tables, menus, and secondary emphasis

Product badge direction is approved: keep white text and darken the existing hues to accessible values: Adult `#0d78d2`, Junior `#ac52b7`, Newcomers `#1c8477`, and Census `#3f7e96`.

**Later migration:** The approved darker fills were applied in the `1.0.0` review package. Earlier Step 9–11 notes below describing the contrast decision as open reflect the historical review state; see `VALIDATION-REPORT.md` for the current result.

Approved: `#a12622` is the shared `--color-error` role with a pale error surface. Forecasting and future forms reference the shared role rather than a page-specific red.

Approved responsive grid: 12 columns on desktop, 6 on tablet, and 4 on mobile, with the reviewed stacking and condensation rules.

Typography consolidation:

- Toolbar is not a production role; the disabled Grid debug toggle uses `--type-control`.
- Message and Helper share Roboto 0.875rem / 400; Helper's slightly different leading/tracking does not justify a separate role.
- `--type-message` is the shared recipe for chat messages, empty/helper copy, feedback copy, and status/error explanations unless a future semantic distinction is approved.
- Caption and Body Small both use Roboto 0.875rem / 400; Caption merges into Body Small.
- Card Title differs from Body Large by only 0.0625rem; report and saved-view titles use `--type-body-large`.
- Body Medium uses Roboto 0.9375rem / 1.3125rem / 400 / -0.0125rem for standard explanatory interface copy.
- Search uses `--type-body-large`.
- The pill/tag-specific former Caption recipe becomes `--type-pill`: Roboto 0.75rem / 0.9rem / 400 / 0.

This is a design decision for the Step 3 implementation pass; it is not applied to the product pages yet.

### Unused declarations to review for removal

- `--space-7`
- `--space-shell-inline`
- `--space-shell-sidebar`
- `--line-height-tight`
- `--line-height-body`
- `--line-height-copy`
- `--type-navigation-tracking`
- `--type-toolbar-tracking`

Removing these is a cleanup proposal, not an immediate edit.

### Important WCAG findings the plan must resolve

| Current use | Evidence | Planned decision |
| --- | --- | --- |
| White text on product pills | Adult 4.11:1, Junior 3.36:1, Newcomers 3.31:1, Census 2.82:1 | Either darken the product treatment or use dark text; preserve the product hue where possible. |
| Focus indicator | 20–25% blue focus colors produce about 1.35–1.46:1 on white | Define a visible focus color with at least 3:1 against adjacent colors. |
| Control boundaries | Common borders are about 1.2–2.5:1 on white | Separate decorative dividers from interactive control boundaries. |
| Placeholder on subtle input surface | About 4.41:1 | Use a darker text token or a stronger surface pair. |
| Error state | Forecasting uses a hard-coded red | Add one semantic error token because the state is real and currently used. |

The page must still keep visible labels, keyboard operation, focus handling, and state meaning; a token cannot make an interaction accessible by itself.

### Public versus internal tokens

Use **public semantic tokens** directly: `--color-brand`, `--color-surface`, `--type-body-large`, `--space-4`, `--radius-control`, and `--shadow-popover`.

Keep **internal recipe primitives** behind complete type recipes: font sizes, weights, line heights, tracking, and case. Components should request `--type-control`, not rebuild it from `--font-size-body` and `--line-height-*`.

### Explicitly do not do

- Rename every current token
- Duplicate all CSS tokens into a second competing JSON system
- Tokenize chart-specific coordinates, drawer widths, or one-time visual nudges
- Add unused success, warning, info, or dark-mode tokens
- Replace Roboto or change approved typography recipes
- Install Style Dictionary or generate a package at this stage

### Approval requested

Approve these decisions to unlock **Step 4 only**:

- [x] `../tokens.css` remains the primary source and is not duplicated into a competing token framework.
- [x] The six-pass cleanup sequence is the right process.
- [x] Unused tokens are removed only after reference checking.
- [x] WCAG color pairs are fixed before the token set is finalized.
- [x] Typography recipes remain the public text API and raw font primitives remain internal.
- [x] One-off geometry remains local instead of becoming global tokens.

**Step 3 approved:** Apply the six-pass sequence only when implementation of the token cleanup is later approved as a separate change.

## Step 4 review — Component contracts

### Status

**Complete; approval required before Step 5.**

### Goal

Give the developer enough definition to reproduce each shared component consistently, without building its ASP.NET implementation and without creating a long proprietary specification for every visual detail.

### Contract template

Every approved component gets one short specification containing:

1. **Purpose:** what user problem it solves and where it belongs.
2. **Anatomy:** the small set of required and optional parts.
3. **Variants:** only meaningful differences already used or approved.
4. **States:** default, hover, focus, selected/active, disabled, loading, empty, and error where applicable.
5. **Content rules:** labels, icons, truncation, wrapping, and required text.
6. **Responsive behavior:** what changes at narrower widths and what must not.
7. **Accessibility:** semantic element, accessible name, relationships, keyboard behavior, focus handling, and screen-reader updates.
8. **Composition boundaries:** which child components or slots are allowed and which logic remains application-owned.
9. **Nested geometry:** when a component contains a rounded inner surface, use `inner radius = max(0, outer radius - inset spacing)` so the curves visually align. Record true circles/pills and optical corrections as explicit exceptions.

Do not repeat token values inside component specifications. Reference semantic tokens and type recipes by name.

### Priority 1 — Global controls

| Component | Needed variants | Key contract focus |
| --- | --- | --- |
| Button | Primary, secondary, quiet/link-style, dropdown; icon + text or icon-only | Action hierarchy, dropdown disclosure, disabled/loading behavior, accessible icon naming |
| ButtonGroup | Equal action pair; text action + attached icon action | Independent grouped actions, internal divider, group label, avoid toggle semantics |
| IconButton | Default, selected/pressed; compact/standard | Label requirement, touch target, pressed state |
| NavigationItem | Default, active, expanded/collapsed | Current-page state and label behavior in collapsed navigation |
| LanguageSelector | English, French, selected | Group semantics and selected state |
| Tabs | Default, selected, disabled | Arrow/Home/End keyboard behavior, panel relationships |
| SearchInput | Resting, focused, suggestions open | Persistent label, clear behavior, suggestions semantics |
| Checkbox / Radio | Default, selected, disabled | Native semantics, visible focus, group labeling |
| SegmentedControl | Selection, icon/text options | Native radio behavior or equivalent ARIA state |
| FormField | Text, select, textarea, required, invalid, disabled | Persistent label, helper/error association, focus, placeholder, and validation state |

### Priority 2 — Feedback and overlays

| Component | Needed variants | Key contract focus |
| --- | --- | --- |
| Drawer | Standard width, full-width mobile, optional resizable preview | Modal versus non-modal behavior, close, focus trap/restore, Escape |
| Dialog | Compact, standard | Native dialog behavior, initial focus, backdrop, return focus |
| Popover | Anchored settings/menu | Trigger relationship, outside click, Escape, focus flow |
| Toast / Status | Success, neutral, error only if actually needed | Live-region role, duration, action behavior, reduced motion |
| EmptyState | No results, no saved items, no chart data | Clear next step and readable status |
| InlineError / ErrorSummary | Field error, form error | Association with field and focus to summary when submission fails |

### Priority 3 — Data and selection

| Component | Needed variants | Key contract focus |
| --- | --- | --- |
| ProductPill | Adult, Junior, Newcomers | Product identity, non-interactive, white-on-accessible-product-color treatment |
| Tag | Report topic, metadata | Pale inset fill, compact padding, no interaction |
| Filter | With category icon and/or remove action | White surface, neutral border, accessible remove name, wrapping |
| IconLabel | Product, Genre, Type, source/category labels | Consistent icon size, gap, typography, and no pill container unless used as another artifact |
| DataTable | Desktop table, narrow responsive list | Native table semantics, selection labels, row actions, horizontal overflow |
| ReportCard | Grid, list, selected | Title/content order, actions, selected state |
| ReportListItem | Default, selected | Keep the same data contract as ReportCard |
| Accordion / Details | Collapsed, expanded | Native `details` behavior, summary text, state |

### Consolidation decisions to document

- One Button family replaces the current separate `action-button`, `preview-action`, and equivalent control styling; dropdown styling is a Button variant with the approved chevron and disclosure semantics.
- Primary and Primary+Icon hover change the fill from `#000` to lighter neutral `#3d3d3d` without movement or elevation.
- One shared Drawer contract covers preview, export, assumptions, and videos, while content and business logic remain block-specific.
- One Filter pattern covers Reports and Forecasting; Forecasting can be a documented density/layout variant.
- One Toast/Status behavior is defined even when pages place it differently.
- Label variants remain separate: ProductPill communicates product identity, Tag communicates report metadata, and Filter represents an active removable selection.
- IconLabel is a recurring pattern, not a pill or badge: it combines an icon with a category/source name.
- ReportCard and ReportListItem share the same content fields and actions while retaining different responsive layouts.

### Developer-owned implementation

The contract does not prescribe:

- ASP.NET controls, Razor components, Tag Helpers, or View Components
- C# events, models, state management, or server calls
- Which front-end library, if any, implements overlays or keyboard behavior
- Domain data fetching or authorization

It does prescribe the rendered behavior and accessibility outcome.

### Approval requested

Approve these decisions to unlock **Step 5 only**:

- [x] The eight-part contract plus the nested-radius rule is sufficient and not overbuilt.
- [x] The three priority groups cover the reusable components that need definitions first.
- [x] Button and Drawer consolidation is the right scope.
- [x] ProductPill, Tag, Filter, and IconLabel remain separate artifacts.
- [x] Nested radius uses outer radius minus inset spacing, with a zero clamp and documented exceptions.
- [x] ASP.NET construction stays with the developer.

**Step 4 approved:** The visual design-system library will be created in Step 6, after the reusable product blocks are defined in Step 5.

## Step 5 review — Reusable blocks

### Status

**Complete; approval required before Step 6.**

### Goal

Define the smallest set of MTM-specific compositions needed to demonstrate the system in context. A block composes approved components; it does not own APIs, ASP.NET implementation, or page business logic.

### Candidate blocks

| Block | Composed from | Page reference |
| --- | --- | --- |
| ApplicationShell | Sidebar, NavigationItem, AccountMenu, Topbar, LanguageSelector | `index.html` root |
| ReportsBrowser | Search, Filter pattern, Chip, ReportCard / ReportListItem, view toggle | Reports |
| ReportPreview | Drawer, header, preview content, resize/collapse controls | Reports |
| SavedDataLibrary | Tabs, grouped detail panel, selection, DataTable, bulk actions | YourData |
| ExportDrawer | Drawer, form controls, orientation control, actions | YourData |
| ForecastFilter | Filter trigger, selected chips, checkbox groups, chart settings | Forecasting |
| ForecastWorkspace | Chart surface, settings, empty/error states, page actions | Forecasting |
| Assumptions | Drawer/Dialog, native details accordion, supporting copy | Forecasting |
| AskMTMPanel | Floating action, context chips, messages, composer | Reports |

### Block contract

Each block will document only:

1. Purpose and page context
2. Components included and allowed slots
3. Data content expected from the application
4. Layout and responsive behavior
5. Interaction ownership at block level
6. Empty, loading, and error presentation
7. Accessibility relationships across its components
8. Page-specific exceptions

No block document repeats its child component contracts.

### Keep page-specific

- Report records and metadata
- Ask MTM responses and conversation behavior
- Saved-data grouping and export operations
- Forecast values, calculations, chart library behavior, and assumptions copy
- Authentication, routing, permissions, and API state

### Order for the Step 6 visual library

1. Foundations: colors, typography, spacing, radius, borders, shadows, focus, motion
2. Components: buttons, icon buttons, language selector, tabs, inputs, checkboxes/radios
3. Data and selection: chips, badges, cards, list rows, tables
4. Feedback: empty, loading, error, toast, popover, dialog, drawer
5. Accessibility is documented in component contracts and final handoff documentation, not repeated as a visual gallery.

### Visual library boundary

Step 6 will be a local static catalog for visual review. It will show the existing approved design, states, and composition rules. It will not become an ASP.NET component package or application page.

### Future-page expansion

The library is intentionally open for later MTM pages:

- Components define stable semantic variants, states, and content slots rather than page-specific class names.
- A new page starts by reusing foundations and approved components. It does not create a second shell, button, filter, overlay, or table system.
- A genuinely new block may be added when it solves a distinct MTM workflow. It should still compose existing components and tokens.
- A reusable component is added to the shared library only after the pattern appears on at least two approved pages or is clearly a global shell/control requirement. One-off page content stays page-local.
- Existing component variants should be extended before adding a near-duplicate component. New variants need a clear use case, visual example, and accessibility review.
- Every new page receives a short addition review: reused items, new variants, new blocks, page-only exceptions, and affected existing contracts.
- The visual library should allow a “Proposed” state for future additions without changing approved components until reviewed.
- Tokens, component names, and block names are versioned so later expansion does not silently change older pages.

Spacing clarification for pills: static pill/badge values use `--space-4` on both inline sides. YourData filter-summary values should follow this rule; tighter asymmetric padding is reserved for removable chips with an end control.

This means later pages can build on the same library while avoiding speculative components for use cases that do not yet exist.

### Approval requested

Approve these decisions to unlock **Step 6 and the first visible library**:

- [x] The nine candidate blocks cover the shared product compositions.
- [x] Business data and application behavior remain page/developer-owned.
- [x] The block contract is intentionally shorter than a component contract.
- [x] The proposed visual-library order is understandable and useful.
- [x] New pages reuse the library and promote patterns only after a clear second use or global-shell need.
- [x] Future additions follow a reviewable proposed-then-approved process.
- [x] The visual library is a static design reference, not an ASP.NET implementation.

**Step 5 approved:** Begin the visual library in Step 6. The later handoff includes a concise `../handoff-docs/DESIGN-SYSTEM.md` linked from `../AGENTS.md`.

## Step 6 review — Visual design-system library

### Status

**Approved. Step 7 may begin in the next session.**

### Scope

Create one local static library page that visually shows the approved MTM system without rebuilding application behavior.

### Library sections

1. Foundations: colors, typography, spacing, radii, borders, shadows, focus, motion
2. Controls: Button, IconButton, LanguageSelector, Tabs, Search, Checkbox, Radio, SegmentedControl
3. Data and selection: ProductPill, Tag, Filter, IconLabel, ReportCard, ReportListItem, DataTable
4. Feedback and overlays: EmptyState, ErrorState, Toast, Popover, Dialog/Drawer anatomy
5. Responsive behavior remains embedded in the relevant examples rather than shown as a separate gallery.

### Review rules

- Examples use the existing approved site appearance.
- Every section distinguishes `Approved` from `Proposed`.
- The library links source files and the relevant product page.
- It does not introduce new application behavior or ASP.NET code.
- It is local and not deployed or published.

### Approval gate

Approval of Step 6 means the visual reference is clear enough to use for page mapping and handoff documentation. It does not approve a token change, ASP.NET implementation, or repository publication.

### Visual deliverable

- `../handoff-docs/design-system-library.html`
- `../handoff-docs/design-system-library.css`

### Approval requested

- [x] The visual organization is easy to scan.
- [x] The examples match the approved MTM language.
- [x] Resolved and pending decisions are clearly distinguished.
- [x] The library provides enough visual context without becoming a product page.
- [x] Step 7 may map every approved page to this library.

## Step 7 review — Approved-page mapping

### Status

**Approved. Step 8 may package implementation-neutral assets.**

### Scope

Map Dashboard, Reports, YourData, and Forecasting from every visible screen region to a shared block, component, token group, or documented page-only rule.

### Canonical source rule

- `index.html` owns the canonical ApplicationShell markup.
- `reports.css` owns the shared shell geometry and responsive behavior.
- Reports, YourData, and Forecasting keep local rendered copies of the shell because they are static routed pages; they do not become shell sources.
- Reports remains canonical only for report browsing, preview, download, and Ask MTM behavior.
- Page-only content and behavior are documented exceptions, not automatic system candidates.

### Visual deliverable

- `design-system-page-map.html`
- `design-system-page-map.css`

### Approval gate

Approval of Step 7 means every approved page has a traceable implementation reference and explicit exceptions, so Step 8 may package implementation-neutral assets without changing product pages.

### Approval requested

- [x] Every approved routed page is mapped.
- [x] Canonical component and source locations are unambiguous.
- [x] `index.html` owns the shell source and routed pages retain only required rendered copies.
- [x] Reports, YourData, and Forecasting exceptions remain page-owned.
- [x] Step 8 may package tokens, fonts, icons, and imagery without changing product pages.

## Step 8 review — Implementation-neutral asset package

### Status

**Approved. Step 9 documentation may begin.**

### Scope

Package the approved tokens, fonts, interface SVGs, report content references, asset rules, and licensing follow-ups without duplicating binaries or changing product pages.

### Package contents

1. `../design-tokens.json`: portable DTCG-compatible token handoff.
2. `../tokens.css`: current approved browser CSS output, including local Roboto declarations.
3. `design-system-package.html` and `design-system-package.css`: browser review and asset usage rules.
4. `public/assets/`: the existing source binaries; Step 8 does not copy or relocate them.

### Package boundaries

- Active scope is Dashboard, Reports, YourData, and Forecasting.
- Roboto 400, 500, and 700 are the only active handoff fonts.
- Interface SVGs are mapped by semantic role; generated filenames remain stable IDs.
- Report covers and preview pages are content fixtures, not reusable UI assets.
- Archived, variant, and unused assets remain outside the package.
- Roboto licensing is recorded; logo, icon, avatar, and report-content origin records remain follow-up items.

### Approval gate

Approval of Step 8 means the token and asset package is clear enough to write the final handoff guide. It does not publish the package or change application behavior.

### Approval requested

- [x] The portable token JSON and generated CSS roles are clear.
- [x] Roboto is the only active handoff typeface.
- [x] The SVG and raster inventory covers the approved pages.
- [x] Icon sizing, accessibility, naming, and replacement rules are sufficient.
- [x] Unused assets and incomplete licensing remain explicit follow-up items.
- [x] Step 9 may define the quick-start and complete handoff documentation.

## Step 9 review — Handoff documentation

### Status

**Approved for validation. Step 10 may verify the completed package.**

### Deliverable

`../handoff-docs/DESIGN-SYSTEM.md` provides the quick-start guide, canonical references, implementation boundary, token reference, complete component contracts, block index, page map, accessibility checklist, and change log. `../AGENTS.md` links to it as the future Copilot handoff entry point.

### Coverage rule

A reusable item can have either an isolated visual specimen or a canonical approved-page visual reference, but it must have a written contract. This resolves the difference between the static catalog and the complete implementation-neutral handoff.

### Approval requested

- [x] The quick-start path is clear.
- [x] Every approved component and block has a reusable contract.
- [x] Canonical sources, page maps, tokens, and assets are indexed.
- [x] The ASP.NET implementation boundary is explicit.
- [x] The accessibility checklist is sufficient for developer acceptance.
- [x] Step 10 may validate the package and record non-blocking findings.

## Step 10 review — Package validation

### Status

**Validation complete with one accessibility design decision required.**

### Deliverable

`VALIDATION-REPORT.md` records package checks, component coverage, accessibility review, resolved issues, and four explicit follow-up findings.

### Result

- Portable token JSON, page-map, asset, component, block, and local-reference checks pass.
- No product page was changed during Steps 8-10.
- The visual library is correctly treated as a reference, not an ASP.NET runtime.
- White text on the Adult, Junior, and Newcomers pill colors fails normal-text contrast. The colors remain unchanged until the treatment is approved.
- Asset origin/licensing and future implementation accessibility testing remain follow-up items.

### Approval requested

- [x] Repeated UI is owned by a component or explicit page exception.
- [x] Token, naming, responsive, asset, and page-reference consistency checks pass.
- [x] Remaining risks are documented without blocking the handoff.
- [x] Keep the approved product-pill colors unchanged and record the contrast treatment as an explicit future decision.

## Step 11 review — Governance and final local package

### Status

**Complete locally. No publication or deployment is authorized.**

### Governance

1. **Propose** a system change with the need, affected pages, and scope.
2. **Review visually** with default and affected states in the local reference.
3. **Review accessibility** for keyboard, focus, naming, contrast, responsive behavior, and status announcements.
4. **Approve and version** with a patch, minor, or major package change.
5. **Migrate** canonical references, affected pages, and migration notes together.

### Versioning

- Patch: correction without intended visual or behavior change.
- Minor: compatible new component, block, variant, token, or asset.
- Major: breaking renamed/removed token, changed contract, or visual/behavior change.

### Current package

- Version: `0.1.0` review
- Entry point: `../handoff-docs/DESIGN-SYSTEM.md`
- Visual reference: `../handoff-docs/design-system-library.html`
- Page reference: `design-system-page-map.html`
- Tokens: `../tokens.css` and `../design-tokens.json`
- Assets: `public/assets/`
- Validation: `VALIDATION-REPORT.md`

### Outstanding design decision

Keep the current Adult, Junior, and Newcomers product-pill colors unchanged. Before the system is described as accessibility-complete, approve and revalidate a compliant text/color treatment.

### Approval gate

- [x] The contribution and review process is concise.
- [x] Versioning distinguishes patch, minor, and major changes.
- [x] Local completion does not authorize publishing, pushing, deployment, or external handoff.
- [x] Page-specific code remains page-specific until separately approved as reusable.
- [x] The product-pill contrast issue remains visible as an open design decision.

## Todos

1. **Inventory existing UI**
   - Audit Dashboard, Reports, Forecasting, YourData, Support, and their shared shell.
   - Catalogue repeated elements, page-specific elements, variants, states, and interaction patterns.
   - Classify each artifact as a primitive, component, pattern, block, template, or page-only composition.
   - Record discrepancies such as duplicated button families, differing drawers, toast variants, and shell behavior.

2. **Establish the design-system taxonomy**
   - Define naming and ownership rules for foundations, components, blocks, and page compositions.
   - Specify which page is canonical for each shared pattern.
   - Distinguish system-wide rules from Reports-, Forecasting-, YourData-, or Support-specific exceptions.

3. **Normalize the token model**
   - Review `../tokens.css` for duplicate, overly specific, missing, and incorrectly named tokens.
   - Organize tokens into semantic groups: color, typography, spacing, radius, border, elevation, motion, focus, grid, and breakpoints.
   - Create a platform-neutral DTCG-compatible JSON token source of truth.
   - Define generated CSS as an implementation output rather than the only token source.
   - Preserve locally hosted Roboto and existing approved typography recipes.

4. **Define component contracts**
   - Start with foundations used across pages: AppShell, Sidebar, Topbar, LanguageSelector, AccountMenu, Button, ButtonGroup, IconButton, Tabs, Search, Checkbox, Radio, Select, ProductPill, Tag, Filter, IconLabel, and Icon.
   - Add feedback and overlay contracts: Drawer/Dialog, Popover, Toast, EmptyState, LoadingState, ErrorSummary, and inline validation.
   - Add data/display contracts: ReportCard, ReportListItem, DataTable, FilterBar, FilterPanel, SearchSuggestions, ChartPanel, and PageFooterActions.
   - For each component document anatomy, variants, sizes, states, responsive behavior, content rules, composition, accessibility, keyboard behavior, focus management, and non-goals.
   - Document semantic HTML intent and ARIA relationships without prescribing .NET controls.

5. **Define reusable blocks**
   - Specify higher-level product blocks: ApplicationShell, ReportsBrowser, ReportPreview, SavedDataLibrary, ForecastWorkspace, ChartSettings, and ExportDrawer.
   - State which components compose each block, what inputs it expects, and which behavior remains configurable.
   - Keep data fetching, business logic, and ASP.NET state handling outside the design contract.

6. **Create a reference catalog plan**
   - Use a static catalog or Storybook only as a framework-neutral visual reference.
   - For every component provide an overview, isolated example, variants, states, code-neutral anatomy, accessibility notes, and usage restrictions.
   - Include realistic default, hover, focus, selected, disabled, loading, empty, and error examples where relevant.
   - Show responsive examples and composition examples at block level.

7. **Map approved pages to the system**
   - Annotate each existing page into its shell, blocks, components, tokens, and one-off content.
   - Record canonical component locations and approved exceptions.
   - Give the developer traceable references from every screen region to a component or documented page-only rule.

8. **Package implementation-neutral assets**
   - Prepare token JSON and generated CSS.
   - Inventory locally hosted fonts, logos, icons, report imagery, and other approved visual assets.
   - Document icon sizing, alignment, accessible naming, and SVG/image usage.
   - Include naming, versioning, licensing/origin, and replacement guidance where needed.

9. **Define handoff documentation**
   - Provide a quick-start guide, token reference, component index, block index, page map, accessibility checklist, and change log.
   - Create a concise `../handoff-docs/DESIGN-SYSTEM.md` for future Copilot sessions and link it from `../AGENTS.md`.
   - Add a concise "implementation boundary" section stating that the developer chooses the ASP.NET component mechanism.
   - Add examples as HTML/CSS/JavaScript references only, not as production ASP.NET code.

10. **Validate the package**
    - Check that every repeated UI element is owned by a documented component or explicit page exception.
    - Check token consistency, contrast, focus visibility, keyboard contracts, naming consistency, responsive rules, and asset references.
    - Review the package with design and development stakeholders.
    - Record unresolved decisions without blocking the handoff.

11. **Publish and govern**
    - Hand off a versioned package in the repository or agreed delivery location.
    - Define a lightweight contribution process: proposal, visual review, accessibility review, version bump, and migration note.
    - Keep page-specific code from silently becoming the new system source of truth.

## Priority sequence

1. Tokens and component taxonomy
2. Shared shell and global controls
3. Buttons, filters, tabs, drawers, dialogs, toasts, and form feedback
4. Data cards, lists, tables, charts, and product blocks
5. Page maps, assets, catalog, and final handoff review

## Recommended tooling

- DTCG-compatible JSON as the portable token contract
- Style Dictionary as the token transformation reference
- A static catalog or Storybook for visual component examples
- Figma/Tokens Studio only if the source design already depends on those tools
- Fluent UI Blazor only as optional implementation reference for the developer, not as the MTM visual system

## Definition of done

- The developer can identify a component from any approved screen.
- Every component has visual, state, responsive, content, and accessibility rules.
- Tokens have one semantic source and a generated CSS output.
- ASP.NET-specific construction is explicitly left to the developer.
- The handoff includes examples, assets, page maps, usage restrictions, and unresolved decisions.

## Separate approval gates

- **Step 1 review:** Approve the inventory and classification findings before defining the taxonomy.
- **Step 2 review:** Approve naming, ownership, and canonical rules before token normalization.
- **Step 3 review:** Approve consolidated token semantics before documenting components.
- **Step 4 review:** Approve component contracts before defining blocks.
- **Step 5 review:** Approve block contracts before planning the reference catalog.
- **Step 6 review:** Approve the catalog structure before mapping pages.
- **Step 7 review:** Approve page mappings before packaging assets.
- **Step 8 review:** Approve the asset package before writing the final documentation.
- **Step 9 review:** Approve the handoff documentation before validation.
- **Step 10 review:** Approve validation findings and resolutions before defining governance.
- **Step 11 review:** Approve governance and the final package before sharing it with the developer.
- Keep publishing, GitHub pushes, and ASP.NET work outside this plan unless separately requested.
