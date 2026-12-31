# Dashboard Strategy - Agent Instructions

Custom Lovelace Dashboard Strategy for Home Assistant. The project generates dynamic dashboards from Home Assistant registry and state data, with a YAML-capable editor. It is user-facing HACS software: keep changes conservative, backwards-compatible, and tested.

This fork is `Cyberhunter88/dashboard-strategy` and must keep its own public names so it can coexist with `TheRealSimon42/dashboard-strategy`.

Current development version: `1.56.2`. Unit tests live beside source modules;
browser tests, shared fixtures, and script integration tests live under `tests/`.

## Public contract

Do not rename or remove these identifiers:

- config type: `custom:dashboard-strategy`
- strategy: `ll-strategy-dashboard-strategy`
- views: `ll-strategy-dashboard-strategy-view-{overview,lights,covers,security,batteries,climate,room,cctv,maintenance,energy}`
- cards: `dashboard-strategy-{summary,lights-group,covers-group,batteries,climate-group,climate-tile,maintenance,top-consumers,area,house-status,alerts,camera,editable,video-tip}-card`
- badge: `dashboard-strategy-count-badge`
- editor: `dashboard-strategy-editor`
- HACS file: `dashboard-strategy.js`
- HACS resource path: `/hacsfiles/dashboard-strategy/` (Home Assistant 2026.11+ Marketplace serves `/local/community/dashboard-strategy/`; the runtime chunk public path handles both)
- section strategy: `custom:dashboard-strategy-room` (`ll-strategy-section-dashboard-strategy-room`, editor `dashboard-strategy-room-section-editor`)
- Marketplace ZIP release asset: `dashboard-strategy.zip` (built by `scripts/release-zip.mjs`)
- HACS name: `Dashboard Strategy`
- dashboard picker metadata: `custom:dashboard-strategy`, title `Dashboard Strategy`, icon `mdi:view-dashboard`. `window.customStrategies` entries carry the bare names `dashboard-strategy` and `dashboard-strategy-room`, because Home Assistant prefixes `custom:` itself; register them only through `registerCustomStrategy()` in `src/utils/custom-strategy-registry.ts`

`dashboard-strategy-editable-card` and `dashboard-strategy-video-tip-card` are reserved but currently unused: the first was removed in 1.41.1 because nothing imported it, the second with the video tips in 1.50.0.

Backwards-compatible YAML aliases are normalized at the entry point. Keep `show_camera_view` as an alias for `show_cctv_view` and `show_maintenance_summary` as an alias for `show_maintenance_view`; explicit fork-native options win.

Existing dashboards use:

```yaml
strategy:
  type: custom:dashboard-strategy
```

## Architecture and data flow

- TypeScript, strict mode, ES2020; Webpack production build with code-split chunks.
- Runtime dependency baseline is `js-yaml ^4.3.1` and `lit ^3.3.2`; keep lockfile-compatible security patches current.
- Runtime source of truth is the Home Assistant `hass` object: `entities`, `devices`, `areas`, `floors`, and `states`.
- `src/dashboard-strategy.ts` registers the main strategy immediately, starts chunk loading early, and `generate()` waits for modules, initializes `Registry`, and pre-resolves views.
- The main strategy declares the Home Assistant registry dependencies `entities`, `devices`, `areas`, and `floors`; keep these aligned with the registries consumed by `Registry`.
- `src/Registry.ts` is a static singleton. It builds raw and pre-filtered entity/device/domain/area lookup maps. Prefer its APIs over rescanning Home Assistant registries.
- Summary-backed utility views use `src/utils/summary-view-utils.ts` as their single activation source. Keep dashboard generation, user visibility, custom-view positioning, and deep links aligned with it.
- Area subgroup ordering is centralized in `src/utils/area-group-utils.ts`; the trailing unassigned bucket must remain last.
- Registry-only properties (`hidden_by`, `disabled_by`, `entity_category`, `platform`, `device_id`) must come from `hass.entities[id]` or `Registry.getEntity(id)`, never from state attributes.
- Visibility is centralized in `Registry._isEntityVisible()`: `no_dboard`, area/group overrides, HA hidden state, config/diagnostic entities, and required state availability are handled there.
- Custom cards receive frequent `hass` updates; preserve reactive updates and avoid rebuilding the full DOM unnecessarily.

Source layout:

```text
src/
|-- dashboard-strategy.ts       # entry, version, registration, generate()
|-- Registry.ts                 # registry indexes and visibility
|-- cards/                      # area, camera, groups, summary, maintenance, top consumers, count badge; shared parts in group/ and summary/
|-- editor/                     # StrategyEditor (host), controllers/ (state and edits), panels/ (rendering), styles/, YAML/config helpers
|-- loaders/                    # bounded eager runtime chunk entry points
|-- sections/                   # overview, areas, weather/energy, custom, plants, agenda, todos, persons, vacuums, maintenance
|-- translations/              # de/en/hu/pl/ru dashboard strings; editor/ holds editor-only strings; English is the fallback
|-- types/                      # Home Assistant, Lovelace, registry, strategy types
|-- utils/                      # filtering, ordering, localization, tiles, badges, maintenance
`-- views/                      # overview, utility, room, CCTV, maintenance, and energy strategies; builders in overview/, room/ and cctv/
```

## Configuration and feature notes

Keep `src/types/strategy.ts`, editor panels/rendering, translations, README, and generated behavior synchronized when adding or changing options. The current surface includes:

- overview: clock/date sizing, alarm and house-mode selector, person/search/status badges, summaries, favorites, section order/visibility, dense placement, plants, agenda, todos, persons, vacuums, maintenance, waste, and alerts
- weather/energy: weather presentation and sensors, pollen entities, weather-start free layout and YAML block overrides, energy distribution, power badge, and linked dashboard
- views: summary, room, CCTV, battery, and maintenance views; standalone utility-view switches; camera renderer/live toggle/WebRTC settings
- rooms/areas: floor and nested area grouping, area ordering/navigation, compact or picture cards, switches and alerts, room pins, locks, scripts, automations, vacuums/mowers, energy, UPS, opt-in window/door badges, safe opt-in cover batch controls, and dedicated switch/outlet sections
- custom content: YAML cards, guided tiles, full sections, custom badges, custom views with `after_view` placement or live references, per-room custom cards, and inline editor overrides
- visibility: per-user view and overview-section display rules plus entity-state-based room and section visibility; these are presentation rules, not access control
- availability and battery behavior: hidden/unavailable filtering, mobile-app and note entities, critical/low thresholds, unavailable battery bucket

The generated maintenance view is resolved centrally through `resolveFeatureToggle`: explicit `false` stays disabled, explicit `true` stays enabled, and an unset option is enabled only when usable maintenance data exists. Other overview sections retain their historical opt-in behavior. Personal entity IDs, custom layouts, and camera view overrides remain configuration-owned.

Important behavior:

- The `no_dboard` label (upstream `no-dboard`) is strict and dashboard-wide: an entity labeled directly or through its device never renders in generated content. Detect it only with `isEntityDashboardLabelExcluded()`/`isDashboardLabelExcluded()` in `src/utils/entity-exclusion.ts`. Entity-valued strategy options are filtered once in `generate()` by `applyDashboardLabelExclusion()` (`src/utils/label-exclusion.ts`); add every new entity option there. Hand-written YAML (custom cards, sections, badges, view overrides) is never rewritten.
- Area temperature/humidity and room primary temperature/humidity use explicit Home Assistant area assignments; other sensor badges may be auto-detected. Resolve them only through `resolveAreaPrimarySensor()` in `src/utils/badge-utils.ts`: `no_dboard`, HA-hidden/disabled entities and a missing state suppress them, while the explicit assignment wins over a config/diagnostic category and configured hidden lists. A suppressed assignment is replaced by the best visible room sensor of the same kind (room sensor, then thermostat sensor, then device-less helper); unassigned areas get no automatic sensor. Overview area cards must not pass shown area sensors in `exclude_entities` and hand replacements to the native card through `area_sensor_overrides`.
- Automatic badge buckets come only from `classifyBadgeSensor()`; the room view and the editor badge list must not reimplement the classification. Low-battery room badges follow `battery_critical_threshold` through live visibility conditions.
- `groups_options.badges.hidden` is badge-local and must never enter the Registry's dashboard-wide exclusion set. Automatic badges show one entity per sensor type (motion and occupancy/presence: one per device; batteries: every critical one) until that type is manually curated; then all still-selected entities of that type render. Explicit `badges.additional` entries remain supported.
- Power, energy, water, and gas sensors belong to the room energy block and are not automatic badge candidates. Config and diagnostic registry entities must not appear in editor entity pickers.
- UPS detection uses only visible pre-filtered entities and is enabled by default.
- `house_mode_entity` accepts user-facing `input_select.*` and `select.*` entities. It renders as a full-width native tile with `select-options`; categorized config/diagnostic selects are excluded from the editor picker.
- Own YAML reaches views only through `src/utils/own-content.ts` (`toCards()`, `toSections()`, `toBadges()`, `toView()`): it accepts a card, list, section or view in every field, skips empty entries and returns valid content unchanged. `generate()` builds each view through `safely()`, so one broken view shows an error page instead of taking down the dashboard.
- Sunrise and sunset tiles are decided only by `showsSunTiles()` in `src/utils/weather-start-defaults.ts`.
- Camera behavior is controlled by `camera_renderer`, `camera_live_toggle`, and `camera_webrtc_streams`; do not assume native `camera.*` entities are always used.
- Dual-lens camera devices render one block per preferred lens stream, but device-level companion entities, PTZ controls, and recordings links render only once per device.
- Areas hidden from the overview remain visible in Security/CCTV by default and get no invalid room navigation link. Only `hide_hidden_areas_in_security: true` filters them from both layouts, cameras, and security activity.
- Room cover batch controls are opt-in in this fork (`show_cover_controls_in_rooms: true`). They target only covers supporting each requested feature and exclude window/door/gate/garage cover classes by using only shading and curtain groups.
- `areas_options.<area>.camera_streams` adds entity-less go2rtc/WebRTC streams to the room camera block only
  (`buildAreaCameraStreamCards()`); Security/CCTV stay entity-based.
- `camera_renderer: webrtc` requires the external `custom:webrtc-camera` card. `camera_webrtc_streams` is keyed by camera entity id and can contain a URL or card options. Keep the native renderer as the dependency-free default.
- Adaptive native tile features are centralized in `src/utils/tile-card-utils.ts` and must only expose features supported by each entity.
  Features newer than the `hacs.json` minimum must be gated with `haVersionAtLeast()` from `src/utils/ha-version.ts`
  (timer actions: 2026.10; alert badge, hue strip and target temperature style: 2026.11; native date card: 2026.12). Multi-feature controls
  stack below the tile and stay behind the opt-in `extended_tile_controls`. Climates with a single target temperature
  show the native setpoint control inline; the mode buttons are only the fallback or part of the extended controls.
- Home Assistant 2026.11 no longer ships `ha-textfield`. Editor free-text fields use `renderTextInput()` from
  `src/editor/text-input.ts`, which renders `ha-input` and falls back to `ha-textfield` on older versions. Do not use
  other internal HA form elements without the same fallback.
- The house status block (`show_house_status`, opt-in, `src/sections/HouseStatusSection.ts`) takes the place of the clock
  block and replaces the date, alarm and summaries blocks and the person/power badges. Decide that only through
  `usesHouseStatus()` and `houseStatusShowsSummaries()` in `src/utils/house-status-utils.ts`; YAML for the clock or
  summaries block wins. Per-user rules of the replaced blocks move to their cards. Window and light chips are skipped
  while a summary tile covers them. Lit area cards (`highlight_lit_areas`, opt-in) are colored live by the area card wrapper through `--ha-card-*` variables.
- Climate activity comes only from `src/utils/climate-state-utils.ts`. Build climate tiles with
  `buildClimateTileCardConfig()` so `show_climate_activity` (default on) is respected; the wrapper card keeps the native
  tile and only adds color. Devices without `hvac_action` must keep the plain native look.
- The security tile names open windows (`countOpenWindows()`); the separate windows tile exists only without it.
  Entities with their own house status tile reach it as `listed_entities` and are not counted again.
- Browser Mod screens (`isBrowserScreen()`) are no lamps: they stay out of the light domain index and the area card
  controls, but keep their tile in the room.
- Security entities and their attention states come only from `src/utils/security-utils.ts`, shared by the security view
  and the security summary; do not classify them separately.
- The alerts block (`show_alerts_section`, opt-in) always comes first. What it reports is decided only in
  `src/utils/alert-utils.ts`; the card collects entities once per registry change, builds alerts live and hides itself
  through its `hidden` property. Waste dates come from `src/utils/waste-utils.ts`.
- Status tiles (house status and summaries block) are listed only in `STATUS_TILES` in `src/utils/status-tiles.ts`,
  which also resolves `status_tile_order`.
- Nothing may appear twice on the overview. Content with a header badge and a section has one row in the editor
  (`PLACEMENTS` in `OverviewPanel.ts`); the cases handled in `OverviewViewStrategy` are covered by the test group
  "nothing twice on the overview". Keep both when users have separate visibility rules.
- Editor presets (`src/editor/presets.ts`) apply only to an empty configuration or an unchanged preset.
- Maintenance data comes only from `src/utils/maintenance-utils.ts`, shared by the maintenance card, the overview section
  and the header count badge. Counters and lists are computed live in the card and badge, never in a view strategy.
- The security category layout renders each entity once per state group with opposite `visibility` conditions. Never
  filter by live state in a view strategy.
- Entity display names come from `formatEntityDisplayName()` in `src/utils/name-utils.ts` (`hass.formatEntityName`
  with device + entity parts, falling back to `friendly_name`). Matching and search heuristics may keep reading
  `friendly_name`.
- Room sections come from `src/views/room/room-sections.ts` (one builder per stack, order in `createRoomStacks()`), room
  header badges from `room-badges.ts`. The lights and covers cards share grouping, headings and pooling through
  `src/cards/group/FloorAreaGroupCard.ts`; change shared behavior there, not in one card.
- Webpack assigns chunks by path (`webpack.config.ts`): `views/overview/` and `cards/summary/` belong to the core chunk.
  Check the patterns when adding folders.
- `themes/dashboard-strategy.yaml` holds one optional theme with Home Assistant theme variables only (no card-mod); do not add more. Cards
  must take background, border, radius and shadow from the theme; `tests/integration/themes.test.ts` checks contrast.
- The room section strategy reuses the room view strategy and folds it into one grid section in
  `src/sections/RoomSection.ts`; options other than `area`/`show_heading` pass through as dashboard options.
- The editor is the main complexity hotspot: preserve YAML parsing, config-changed events, expansion persistence, inline-editor state, and error reporting.
- Weather layout, room options, the card picker, overview, summaries, and the favorites/room pin/quick action
  lists have focused panel modules under `src/editor/panels/`. Configuration and config events stay in the
  editor host (`StrategyEditor.ts`). Each feature with its own state has a controller in `src/editor/controllers/`
  (rooms, area cards, custom content, custom views, weather start, card picker) that is the host of its panels and
  changes the config only through `_applyConfig()`/`_applyYamlConfig()`. Plain option panels use `OptionPanelHost` with
  the shared `toggleRow` helper. Simple option metadata lives in `src/utils/option-metadata.ts`.
- Config updates and layout logic without UI state belong in pure editor modules: `src/editor/area-options-config.ts`
  (immutable `areas_options`/`areas_display` updates that prune empty levels) and `src/editor/weather-start-layout.ts`
  (free weather-start layout). Add new room option updates there instead of copying the nested update code.
  Entity lists use `renderEntityList()`/`renderEntityPicker()` from `EntityListPanel.ts`, never
  a text field for entity ids. Sortable editor lists use `createDragSortHandlers()`/`moveKey()` from `src/editor/drag-sort.ts`; YAML-backed items
  are updated with `withParsedYaml()` from `src/editor/editor-yaml.ts`.
- Editor panels are listed only in `EDITOR_NAV_GROUPS` (`src/editor/editor-panel-registry.ts`), one group per tab
  (start page, rooms, pages, general): each panel appears in one group and needs `editor.panel_<key>` and
  `editor.panel_desc_<key>`. The panel row already shows the title, so panel bodies start without one, and labels do not
  repeat it. Options that depend on a switch go into `nestedOptions()` below it. Map every option to its panel in
  `src/editor/option-search.ts`; the search focuses the control whose id is the option key with dashes. Use `toggle-row` (switch), `choice-row` (radio) and `form-label` for rows, `renderYamlStatus()` for YAML
  results, and `ha-icon` with an existing MDI name instead of text glyphs.
- Overview sections are driven by `src/sections/section-registry.ts`: a new toggle-backed section needs its registry
  entry, a `SectionKey`/`WeatherStartKey`/`HeadingKey`, the default order, the editor block meta, translations in all
  five languages, and a builder wired into `OverviewViewStrategy`. Sections that react to live state (media, air
  quality alerts) use Lovelace visibility conditions; the strategy only regenerates on registry changes, so never
  decide "is playing"/"above threshold" at generation time.
- Child devices inherit the parent device's area: resolve areas with `Registry.getDeviceAreaId()`, never with
  `device.area_id`.
- Project documentation lives in this repository under `docs/`. There is no
  external Second Brain dependency; do not look for or create the retired Homelab vault.

## Performance constraints

- Keep the entry chunk small and register `ll-strategy-dashboard-strategy` immediately.
- js-yaml is a lazy `yaml` chunk. Never import `js-yaml` directly: use `requireYaml()` from `src/editor/editor-yaml.ts` inside a user action wrapped in `withYaml()`. The editor preloads the chunk in `connectedCallback`; tests that parse YAML call `preloadYaml()` first. Code that runs while rendering must work without it (`isYamlLoaded()`).
- Dashboard strings live in `src/translations/<lang>.json`; editor-only `editor.*` strings live in `src/translations/editor/<lang>.json` and are registered by `src/editor/editor-translations.ts`, so they never load with the dashboard. Put a new key in the file matching where it renders; `scripts/lint-translations.mjs` rejects `editor.*` keys in the dashboard files.
- Keep code splitting and content-hashed chunk names; start loading chunks from the entry point.
- Pre-resolve views in `generate()` rather than returning lazy strategy stubs.
- Use Registry pre-filtered maps instead of repeated per-card scans.
- Keep lights and covers group-card tile pooling; do not reintroduce repeated `innerHTML` rebuilds.
- Group cards create new tiles through `takeTileSlot()` (`src/cards/group/tile-batches.ts`), a per-frame budget shared by all cards. Order pooled cards only with `reconcileChildren()`/`placePooledCards()`: every move disconnects and renders a native card again.
- Preserve pooled floor/area heading cards and reactive `Etage → Bereich → Entitäten` reconciliation in lights and covers cards.
- Pass only existing controls/sensor classes to area cards and only supported features to tile cards.

## Development workflow

At the start of every session, read `STATUS.md`, this file, and any more specific `AGENTS.md`; check `git status --short --branch` before editing. Keep `STATUS.md` current when work changes the development state, open tasks, decisions, or next steps. Record only public, project-level facts there. Preserve unrelated user changes; never reset or restore files you did not create.

Use the same Node.js/npm and Git commands in VS Code and the local Codex CLI on Windows or CachyOS. Run scripts from the repository root; use `node`/`npm` without OS-specific path separators or shell syntax in shared instructions. Do not commit local editor settings, machine-specific paths, credentials, Home Assistant configuration, or private notes. Keep line endings and generated `dist/` behavior consistent with `.editorconfig` and existing build scripts.

Useful checks:

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run test:browser
npm run build
node scripts/lint-translations.mjs
node scripts/verify-version-sync.mjs
node scripts/verify-hacs-distribution.mjs
npm audit
git diff --check
```

For source changes, run typecheck and lint; run tests/build when practical. User-facing behavior should also be validated against the live Home Assistant instance before publishing when that integration is available. Production builds write to the ignored `dist/` folder; never commit it. The release workflow builds it and attaches the files and the ZIP to the release, where HACS and the Marketplace install them from. The browser tests need a production build first. Development builds (`npm run build-dev`, `npm run watch`) write to the ignored `dist-dev/` folder and must never target `dist/`.

Documentation recordings under `assets/` are WebP files referenced from `README.MD` and `docs/`. Add new media as WebP at no more than 800 px width and keep its extension covered by the media pattern in `scripts/check-secrets.mjs`.

`CLAUDE.md` only imports this file; keep all agent instructions here.

## Version, Git, and release rules

Do not commit directly to `main`; use a new `codex/<topic>` branch for each task and integrate through a PR. Before switching branches, pulling, or starting a new task, inspect `git status --short --branch`; preserve all uncommitted changes and stop if the operation would overwrite them. Never use reset, clean, force checkout, or an automatic stash to discard or hide user work. For a computer switch, commit and push the current feature branch with authorization, then fetch and pull that same branch on the other computer after checking its working tree. Respect existing branches and unrelated changes. Stage only intended paths and inspect `git diff --cached` before committing. Run relevant tests before a push; for source changes use the checks above. Never push without explicit user authorization. Before push/PR/release, verify the intended repository and remotes explicitly (`origin` is the fork; do not rely on an accidental GitHub CLI context). Never rewrite published history without explicit approval.

This is a public repository. Never commit secrets, tokens, private entity IDs, local configuration, or confidential infrastructure details, including in examples, logs, `AGENTS.md`, and `STATUS.md`. Before each push, run `node scripts/check-secrets.mjs --outgoing` and review its result together with any available shared Codex Git secret scanner. The repository pre-push hook runs the portable check automatically; install it as documented in `docs/development-workflow.md`. Do not silently bypass a failed or missing security check. Investigate and remove findings before pushing; if a finding already exists in published history, report it without printing its value and get approval before any history rewrite.

Version surfaces must stay aligned:

| File | Field |
| --- | --- |
| `package.json` | `version`, source-of-truth SemVer |
| `package-lock.json` | lockfile version metadata |
| `src/dashboard-strategy.ts` | `STRATEGY_VERSION` |
| `dist/dashboard-strategy.js` | built version output |
| GitHub release/tag | `v<version>` |

Use `scripts/verify-version-sync.mjs` early for release work, then run the build. Patch versions are bugfixes; minor versions are features; beta releases are GitHub pre-releases. A hygiene-only change without a version bump does not need a release/tag.

Normal feature flow: branch from `main`, implement, validate, build, commit the source (never `dist/`), push, open a PR, wait for CI/HACS validation, then merge. Merging never releases by itself; the release is started manually (see below).

For every functional change, determine whether the version change is PATCH,
MINOR, or MAJOR and update `package.json.version` in the same pull request. Never create
or push Git tags or GitHub releases by hand. The release is never created
automatically on merge, because several pull requests may reach `main` with the
same version. Once the intended pull requests are merged, run the "Version Release"
workflow manually (Actions > Version Release > Run workflow, branch `main`); it
creates the `v<version>` tag and GitHub Release for the current `package.json`
version and verifies the assets.

CI must run for pull requests targeting `main`, after pushes or merges to
`main`, and through `workflow_dispatch`. CI performs the project quality,
build, test, and validation checks but never creates tags or
releases.

## Porting upstream/community changes

Port behavior manually into the current TypeScript structure. Preserve fork public names and current architecture. Update types, editor UI, translations, README, and tests when applicable. Credit the original author in the commit when appropriate and reference the source PR/issue.

## References

Read current repository code and README before making claims about behavior. Optional local read-only references may exist under `../references/` for Home Assistant strategies, Mushroom Strategy, and HACS documentation. For current Home Assistant frontend behavior or release notes, use current upstream sources.
