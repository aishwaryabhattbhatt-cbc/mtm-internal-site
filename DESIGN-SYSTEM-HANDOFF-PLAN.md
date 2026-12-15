# MTM design-system handoff plan

## Problem

The built MTM pages share a recognizable visual system, but reusable UI is still expressed primarily as page-specific HTML, CSS, and JavaScript. An ASP.NET developer needs a clear, technology-neutral source of truth for foundations, components, blocks, behavior, accessibility, and assets without receiving an ASP.NET implementation from this work.

## Outcome

Produce a design-system handoff package that describes what to build and how it should look and behave, while leaving Razor, Blazor, MVC, controllers, state management, and .NET architecture to the developer.

## Delivery method

Work on **one numbered step at a time**. After each step:

1. Update this plan with a dated review section named `Step N review`.
2. Present the findings, proposed normalization decisions, and any files/artifacts created for review in that section.
2. Explain what is system-wide, what is page-specific, and what remains unresolved.
3. End the section with `Approval requested` and the exact decisions the user is approving.
4. Use the approval prompt shown in Chat to approve, request changes, or reject the step.
5. Stop and wait for explicit user confirmation.
6. Incorporate requested revisions into that same step.
7. Move to the next step only after the user confirms.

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
- RemovableChip, Badge/Pill, and FilterCategory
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
- `tokens.css`
- `TYPOGRAPHY.md`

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
| Foundation tokens | `tokens.css` | One semantic source owns each value. |
| Typography usage | `TYPOGRAPHY.md` and `tokens.css` | Select recipes by purpose, not font size. |
| Global shell | Approved root / Reports shell | Sidebar and top-bar geometry are shared across built pages. |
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

- [ ] The foundation, primitive, component, pattern, block, and page hierarchy is correct.
- [ ] Purpose-based naming is the right shared vocabulary.
- [ ] The canonical page ownership matches the approved designs.
- [ ] Page differences must be documented as variants or exceptions.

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
   - Review `tokens.css` for duplicate, overly specific, missing, and incorrectly named tokens.
   - Organize tokens into semantic groups: color, typography, spacing, radius, border, elevation, motion, focus, grid, and breakpoints.
   - Create a platform-neutral DTCG-compatible JSON token source of truth.
   - Define generated CSS as an implementation output rather than the only token source.
   - Preserve locally hosted Roboto and existing approved typography recipes.

4. **Define component contracts**
   - Start with foundations used across pages: AppShell, Sidebar, Topbar, LanguageSelector, AccountMenu, Button, IconButton, Tabs, Search, Checkbox, Radio, Select, Chip, Badge, and Icon.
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
   - Provide a quick-start guide, token reference, component index, block index, page map, asset manifest, accessibility checklist, and change log.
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
