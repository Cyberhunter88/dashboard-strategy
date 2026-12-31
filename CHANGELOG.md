# Changelog
All notable changes to this project will be documented in this file.  
This project adheres to [Semantic Versioning](http://semver.org/spec/v2.0.0.html).

A list of unreleased changes can be found [here](https://github.com/Cyberhunter88/dashboard-strategy/compare/v1.45.0...HEAD).

## 1.56.2

- Smoother pages with many tiles: the lights, covers and battery groups build their tiles over several frames instead of in one block, so the page appears and reacts sooner.
- When a light, cover or battery changes its group or place, only its own tile moves. Before, the tiles behind it, and in the battery, maintenance, climate and top consumers cards all tiles, were attached and rendered again.

## 1.56.1

- New: sunrise and sunset can stay without the weather. `show_sun_tiles: true` shows the tiles also with `show_weather: false`, with the full weather and without the house status. In the editor the switch stays available below the weather.
- Own content can no longer break the dashboard. An empty entry in a list of cards, such as a leftover `-`, took down the whole dashboard with `hide_unavailable_entities`; it is now skipped.
- Pasted YAML is placed by what it is: a card, a list of cards, a section or a view works in every field for own cards, sections, badges, room content and views. Stacks in a layout block are no longer mistaken for a section.
- A page that cannot be built shows a message with the reason, and the other pages keep working.

## 1.56.0

- Fixed: the editor stayed empty for dashboards with custom YAML when a panel with an entity picker was left open (since 1.55.0).
- Fixed: with a saved block order the house status was missing from the list in the editor and could not be moved.
- Fixed: the "Add area" and "Add floor" lists in the editor were far too tall on phones.
- Fixed: the house status card showed persons with an unknown state as away. Persons, weather and power without a known state are now left out until they are back.
- The option search no longer lists every option of a panel whose description mentions the word.
- The weather in the house status card and the weather section below are switched separately. Turning off the weather section (`show_weather: false`) keeps the weather in the card; `show_house_status_weather: false` removes it there.
- New: `show_sun_tiles: false` leaves out the sunrise and sunset tiles below the house status.
- The security tile of the house status no longer counts locks and other entities again that have their own tile next to it. It then says "Everything else secure" while such an entity is unsafe.
- Browser Mod screens no longer count as lights in the summary, the lights view and the area cards. Their tile in the room stays.

## 1.55.1

- Security and windows are one tile: it says "1 window open", "1 unsafe" for locks, doors and detectors, or both. The separate windows tile (`show_windows_summary`) appears only while the security tile is off.

## 1.55.0

- New: "Important now" (`show_alerts_section`) at the top of the start page. It appears only while something needs attention: smoke, gas or water, weather warnings (DWD, NINA, Meteoalarm), open windows in the rain, the waste collection of tomorrow, and running or finished appliances. Each kind can be switched off (`alerts_hidden`); `appliance_entities` selects the appliances.
- New: the tiles of the house status can be picked and sorted in the editor (`status_tile_order`), including alarm system (`show_alarm_tile`), locks (`show_lock_tiles`) and any other entity (`status_tile_entities`). The order also applies to the summaries block.
- New: a quick start in the editor sets up an empty dashboard as "Simple" or "Show everything".
- Calendars, to-do lists, waste sensors, light favorites and extra security entities are picked from a list instead of being typed as entity IDs.
- Nothing appears twice on the start page: with the windows tile, the security tile no longer counts open windows again; favorites leave out tiles of the house status, the media section leaves out favorite players, the sun badge gives way to sunrise and sunset in the weather block, and the "next collection" tile gives way to the reminder. Persons, now playing and updates have one choice in the editor: header or section.
- The editor menu is sorted into four tabs: start page, rooms, pages and general. The long "Summary details" panel is split by page (lights, covers, security and cameras, climate, batteries and maintenance), and the weather, to-do and waste options sit directly below their section switch.
- Labels and descriptions in the editor are shorter. Options that only matter together with another one appear once that option is on.
- The option search replaces the menu while it is used, jumps to the option itself and also finds overview sections. Existing options keep working.
- Fixed: with the house status and a custom block order, the full weather could not be selected in the editor.
- Fixed: the dashboard check opened the wrong panel for some entries, such as room options and custom views.

## 1.54.1

- Area cards no longer glow golden while a light in the room is on. `highlight_lit_areas: true` turns the glow back on.

## 1.54.0

- The house status is now one block: the card with greeting, time, weather, persons and power, then the alarm system and locks as native tiles, then the summaries with security first. The separate summaries block is left out while the house status shows them; a free layout without summaries stays without them.
- The background of the card follows the sun: blue by day, purple to orange at dusk and dawn, dark blue at night. `--dashboard-strategy-status-background` in a theme still wins.
- With the house status, the weather block shows the next 24 hours of temperature and precipitation plus sunrise and sunset. `weather_start_weather_mode: full` keeps the full weather.
- The buttons for locks and the alarm system in the card became tiles. Open windows appear as a button only while the security and windows summaries are off.
- New: `show_waste_section` adds a movable section with the next waste collections. It finds the sensors of the Waste Calendar integration on its own; `waste_entities` selects other sensors.

## 1.53.0

- The house status card shows more, as small buttons that open the details: open windows (only while one is open), locks (highlighted when not locked), the alarm system and lights that are on. Windows and lights are left out while their summary tile already shows the number.
- With the house status card, the alarm system from `alarm_entity` is shown in the card instead of its own block. YAML for the alarm block still wins.

## 1.52.1

- The theme picker in the editor starts with Home Assistant's default, "Dashboard Strategy Soft" and the selected theme. A button shows all installed themes, because theme packs easily add more than 50 entries.

## 1.52.0

- Thermostat tiles show the target temperature with -/+ buttons, next to the activity and the current temperature. Before, room tiles did not show the target temperature at all, and the climate view listed two unlabeled temperatures that were cut off on phones.
- The mode buttons (off/heat) moved to the details dialog, because the orange "heat" button looked like active heating even when idle. `extended_tile_controls` shows them below the tile. Devices without a single target temperature keep them.
- New: `show_house_status` adds a house status card with greeting, time, date, weather, persons and power usage. It replaces the clock, the date and the person and power badges in the header. Off by default.
- New: area cards glow golden while a light in the room is on (`highlight_lit_areas`, on by default).
- Only one optional theme is left: "Dashboard Strategy Soft", now in neutral greys with fine borders and round icons. "Warm" and "Glass" are removed from `themes/dashboard-strategy.yaml`; copies already installed in Home Assistant keep working.

## 1.51.0

- New: three optional themes in `themes/dashboard-strategy.yaml` (Soft, Warm, Glass), each with a light and a dark mode. They use only Home Assistant theme variables and need no card-mod. The setup is described in `docs/configuration.md`.
- Summary tiles line up with the native tiles next to them (icon size, spacing, height) and follow the theme completely, including card blur and the tile icon shape. The "unsafe" yellow is now amber, which is easier to read on light cards.
- The summaries heading looks like the other section headings and has an icon. The slim variant keeps the small heading.
- Light group frames follow the theme's card border color, radius and background instead of fixed values.
- The theme setting in the editor shows its description.
- Maintenance without behavior changes: long source files are split into focused modules. `StrategyEditor.ts` shrinks from about 2,340 to 450 lines (feature controllers in `src/editor/controllers/`), `RoomViewStrategy.ts` from about 1,030 to 90, `OverviewViewStrategy.ts` from about 1,000 to 330, `CctvViewStrategy.ts` from about 710 to 120. The lights and covers cards share one base class instead of duplicated grouping and pooling code. The editor and views bundles are about 7 % and 13 % smaller.

## 1.50.1

- Fix: in the battery view, battery sensors without a percentage ("Normal") had a grey icon in the "Good" group. They are now green like the others; unavailable batteries stay grey.

## 1.50.0

- New editor design: panels are rows with an icon and a short description in three groups (overview, areas and rooms, advanced), options are switches with the label on the left, and the nested frames with repeated titles are gone. The option search replaces the separate jump menu. On phones, switches stay beside their label. Ambiguous panel names are clearer ("Layout & design", "Set up rooms", "Room options", "Header & blocks").
- New: `show_maintenance_tile` adds a summary tile with the live number of pending updates, unavailable devices and critical batteries. It opens the maintenance view.
- The now-playing badge shows the title, and the sun badge shows the time of the next sunset or sunrise.
- The top consumers in the energy view are ranked live (`dashboard-strategy-top-consumers-card`). The order is updated at most every ten seconds so tiles stay readable.
- The phone battery in the persons section appears only below `battery_critical_threshold`.
- Summary tiles use the tinted icon circle of Home Assistant's native tiles.
- Fix: two icons that do not exist in Home Assistant's icon set were replaced; the light favorites heading had no icon.
- Removed: the video tips in the maintenance view (`show_video_tips`, `dashboard-strategy-video-tip-card`) and the native hint variant of the search card (`search_card_variant: tip`). Existing configurations keep working: both options are ignored, and the editor drops them on the next save. `show_search_card` now always uses `custom:search-card`, which must be installed.

## 1.49.3

- Fix: the updates and unavailable badges in the overview header showed only an icon, never the number, and were decided when the dashboard was generated. Both now count live and disappear at zero. The updates badge also counts updates that Home Assistant files under configuration (for example Shelly firmware), like the maintenance view. The unavailable badge counts devices instead of single entities, so it matches the maintenance view, and opens that view instead of the details of an unrelated sensor.
- Fix: the maintenance view listed critical batteries and unavailable devices as of the last dashboard generation. The new `dashboard-strategy-maintenance-card` updates the lists, counters and the all-clear message live and now leads the view.
- Fix: the maintenance section on the overview kept finished updates and missed new ones. It now follows the live state and hides while everything is current.
- Fix: low-battery room badges were decided at generation time. They now appear and disappear with the battery level; a room with several low batteries shows all of them.
- Fix: custom cards assigned to the media, timers or maintenance section disappeared together with the section while it was idle, and a block stacked below such a section was hidden with it.
- Fix: with rooms grouped by floor, "EG" and "UG" were also found inside other words, which put floors into the wrong column. Names without a known term now use the floor level from Home Assistant.
- The phone battery in the persons section uses Home Assistant's level color instead of always being red, and thermostats among the room pins show heating activity like everywhere else.

## 1.49.2

- Fix: the security summary now counts the same entities and states as the security view. Water leaks, carbon monoxide, heat, safety, tamper and lock sensors, jammed or opening locks, and moving doors, gates, garages and windows no longer show as "All secure". Relay contacts of switch devices are no longer counted, and `hide_hidden_areas_in_security` also applies to the summary. The displayed number can change.

## 1.49.1

- Fix: with lights or covers grouped by floor, floor headings disappeared or stayed on the wrong floor after the entities of a floor changed state (for example all lights off and one on again).
- Fix: the cameras heading in the security view linked to `cameras` instead of the camera view `cctv`.
- Fix: custom cards assigned to the areas section rendered twice in the generated overview order.
- Fix: a room light order from `areas_options.<area>.groups_options.lights.order` was sorted again by the lights card and had no effect.
- Fix: the now-playing and sun badges were decided when the dashboard was generated and went stale. They now follow the live state through native visibility conditions; at most one player badge shows at a time.
- Performance: a moving cover no longer rebuilds its whole group on every position report, unchanged headings are not configured again, and the maintenance view scans the registry once instead of once per section.
- Cleanup: removed the unused combined overview section builder and merged duplicated weather and group card code.
- Development dependencies updated through `npm audit fix` (Vite, minimatch).

## 1.49.0

- Climate tiles show when a thermostat is really heating: while `hvac_action` reports heating the tile glows orange, blue while cooling, and the icon turns grey when idle. Home Assistant colors the tile by mode, so heat mode looked the same with a closed valve. Works with Better Thermostat and every integration that reports `hvac_action`; other devices keep the native tile. Applies to room views, the climate view and favorites. On by default, `show_climate_activity: false` restores the plain tile.
- The climate summary shows a flame and the number of thermostats that are heating.
- Fix: the climate view grouped thermostats (heating, cooling, idle, off) only when the dashboard was generated, so groups and counters went stale. The new `dashboard-strategy-climate-group-card` regroups live.
- Fix: the security view's category layout had the same problem: a window opened later stayed under "closed". Groups now follow the live state through native visibility conditions, and entities in other states (`unavailable`, `opening`, `jammed`) no longer disappear.
- The lock/close buttons in the security headings now target every entity of the category instead of the ones that were open when the dashboard was generated.
- Checked against Home Assistant 2026.12.2: none of the frontend components removed in 2026.11 and 2026.12 are required.

## 1.48.0

Ported from upstream [simon42-dashboard-strategy v1.5.0](https://github.com/TheRealSimon42/simon42-dashboard-strategy/releases/tag/v1.5.0).

- New opt-in `show_garage_door_contacts_in_rooms`: garage door contacts (`binary_sensor` with `device_class: garage_door`) show as room badges, like the window and door contact toggles (upstream #506).
- Radon sensors become automatic room air-quality badges: `device_class: radon`, or the units `Bq/m³`/`pCi/L` for integrations without a device class; gas meters in `m³` never match (upstream #521).
- Fix: the lights, covers and battery views grouped by area dropped entities of areas hidden from the overview, while the summaries still counted them. Hidden areas now keep their group, without a room link (upstream #507).
- Fix: in the editor, areas created after the area order was saved could not be moved, and without a saved order the first drag used the registry order instead of the displayed alphabetical one (upstream #558).
- Fix: with `nested_groups`, members of integration light groups that expose `group_entities` (e.g. Zigbee2MQTT groups) are nested under their group (upstream #547).

## 1.47.0

- The overview date uses the native `date` card on Home Assistant 2026.12+ instead of requiring `custom:button-card`. `weather_start_date_card` accepts `date` (new default), `button-card` and `markdown`; older versions keep button-card as the fallback for `date`.
- Fix: the editor's tutorial links for custom badges and views pointed to removed `.gif` files.
- Cleanup: removed the unreachable custom card/section list editors and their handlers, unused weather presentation code, types, styles and 22 translation keys. YAML keys that were already ignored stay harmless.
- Development dependencies updated through `npm audit fix` (0 known vulnerabilities).

## 1.46.0

- New room option `areas_options.<area>.camera_streams`: go2rtc stream names or URLs without a Home Assistant camera entity render in the room's camera block as `custom:webrtc-camera` cards with the low-latency defaults (`mode: webrtc,mse`, muted, only while visible), independent of `camera_renderer`. Object entries take `name`, `hd_url` (browser_mod HD popup) and the webrtc-camera options. The room editor gets a "go2rtc camera streams" field (one `stream | Name` per line) that keeps YAML-only options. `show_cameras_in_rooms: false` hides them too.

## 1.45.0

Home Assistant 2026.11 compatibility and adoption of its new dashboard features. Every new feature is gated on the running Home Assistant version, so older installations keep the previous behavior.

- Fix: the editor's free-text fields (light favorites, agenda/to-do entities, extra security entities, room visibility rules) were invisible on Home Assistant 2026.11, which no longer ships `ha-textfield`. They now use `ha-input` and fall back to `ha-textfield` on older versions (`src/editor/text-input.ts`).
- Fix: the dashboard picker entry was registered as `custom:dashboard-strategy`, and Home Assistant prefixes `custom:` itself, so a dashboard created from **Add dashboard** got the type `custom:custom:dashboard-strategy` and failed to load. The entry now uses the bare name; a legacy entry is replaced.
- Fix: the editor reads the current `--ha-font-family-body`/`--ha-font-size-m` theme variables; Home Assistant 2026.11 removed `--mdc-typography-*`, so the editor fell back to Roboto 14px instead of the theme font.
- New section strategy `custom:dashboard-strategy-room` (Home Assistant 2026.11+ "Community sections"): one generated room as a single section for any manual sections dashboard, with an area picker editor, a stub preview, and pass-through dashboard options.
- Timer tiles (overview timers section and room helper block) get the native start/pause/cancel buttons (`timer-actions`, Home Assistant 2026.10+).
- Smoke and gas `binary_sensor` room badges use the native alert badge that turns red and pulses while active (Home Assistant 2026.11+).
- New opt-in `extended_tile_controls`: color lights add the hue strip (`light-color`) and climates with a target temperature add +/- buttons (`target-temperature`) in the lights, climate and room views (Home Assistant 2026.11+).
- Display names use `hass.formatEntityName` (device + entity, Home Assistant 2026.4+) like the built-in cards, falling back to `friendly_name`, which Home Assistant plans to deprecate.
- Releases attach `dashboard-strategy.zip` with all lazy chunks for the Marketplace in Home Assistant 2026.12+, in addition to the single files for older versions (`scripts/release-zip.mjs`, checked by `verify-release-assets.mjs`).
- README: Marketplace installation, creating the dashboard from the picker, the new features, and `ha-marketplace:exclude` markers around GitHub-only sections.

## 1.44.7

- Room badges: the badge-local `hidden`, `names_visible`, and `names_hidden` options now also apply to the primary temperature/humidity badges (previously the only way to remove them was changing the Home Assistant area assignment), and an entity never renders twice when it is also listed in `additional`. Badge assembly lives in the tested `buildRoomBadges()`.
- Room sensor replacement: when the assigned area sensor cannot be shown, appliance, server, and outdoor readings (NAS, printer, fridge, soil, ...) are no longer chosen; a device that provides both temperature and humidity is preferred.
- Badge classification: the sensor `device_class` now wins over name heuristics (a `..._battery_temperature` sensor is no longer a battery badge), names match whole words only (no more `voc`/`co2` substring hits), and Kelvin temperatures are excluded like °C/°F.
- Editor diagnosis: rooms without an assigned temperature/humidity sensor get an info hint with the best visible candidate, since they get no automatic room badge.

## 1.44.6

- Maintenance without behavior changes: `StrategyEditor.ts` shrinks from about 2,680 to 2,460 lines. The three drag-and-drop implementations (area order, room stack order, weather-start layout) now share `createDragSortHandlers()` and `moveKey()` in `src/editor/drag-sort.ts`, and the custom view/card/section/badge YAML handlers use one `withParsedYaml()` helper. Dropping an item on its own position no longer fires an unchanged config.

## 1.44.5

- Maintenance without behavior changes: `StrategyEditor.ts` shrinks from about 3,250 to 2,690 lines. The room option updates (entity and group visibility, extra badges, badge names, area visibility, navigation pins, area and stack order, room custom cards) are pure functions in `src/editor/area-options-config.ts`, which replace five near-identical copies of the nested update-and-prune code. The free weather-start layout logic (disabled blocks, area/floor options, legacy order, item normalization, labels) lives in `src/editor/weather-start-layout.ts`. Both modules have their own tests.

## 1.44.4

- Performance: js-yaml moved out of the editor chunk into its own `yaml` chunk. The editor opens without it and loads it in the background; every YAML action (typing YAML, the card picker, the dashboard check) waits for it only if it is not there yet. The editor chunk drops from about 284 KB to 241 KB (55 → 43 KB brotli), below webpack's size warning. No visible changes.

## 1.44.3

- Housekeeping without behavior changes: 64 unused translation keys removed in all five languages (60 `editor.*`, 4 `stacks.*`; each checked against literal and dynamically built keys), so the translation chunks are a little smaller. `find-unused-translations.mjs` now reports none.
- Type cleanup: the lights/covers group cards type their dashboard config and heading cards, the card picker types the native editor element, and the overview view, covers view, availability badges, debug helper and Home Assistant service types no longer use `any`.
- Development dependencies updated within their major version: ESLint 10.15, TypeScript-ESLint 8.73, webpack 5.113, Playwright 1.65.1 and home-assistant-js-websocket 9.9 (`npm audit`: 0 vulnerabilities).

## 1.44.2

- Performance: editor-only strings (`editor.*`, about 85 % of all translations) moved to `src/translations/editor/` and load only with the editor. Every dashboard load is smaller: the eager `core` chunk drops from about 134 KB to 97 KB (34 → 24 KB brotli) and each language chunk by about 85 % (German 50 KB → 7 KB). Editor strings in other languages load as small `lang-editor-*` chunks when the editor opens. No visible changes.
- The two search card tip texts moved from `editor.*` to `sections.*`, because the dashboard renders them.

## 1.44.1

- The `no_dboard` label is strict and dashboard-wide again: an entity carrying it (or the upstream `no-dboard`) is never shown by this strategy, including a temperature/humidity sensor assigned in the Home Assistant area settings. This reverts the 1.44.0 exception for labeled area sensors; the area assignment still wins over a config/diagnostic category or a room hidden list.
- Fix: the label also works on **devices**. A device labeled `no_dboard` now hides every entity it provides (previously only entity labels were checked, so a labeled thermostat device still showed its sensors).
- Rooms keep their temperature/humidity without manual changes: when the sensor assigned in the area settings cannot be shown (label, hidden, no state), a visible sensor of the same kind in that room replaces it, both as room badge and on the overview area card. A dedicated room sensor wins over a thermostat's own sensor, which wins over device-less helpers such as smoothed values. Rooms without an assignment still get no automatic temperature, so server or printer temperatures are never guessed.
- Entities chosen in the strategy options now follow the same rule: favorites, light favorites, quick actions, room pins, extra room badges, security extra entities, weather sensors, pollen, agenda calendars, to-do lists, alarm, house mode, weather and power badge entities are filtered once in `generate()`. Hand-written YAML (custom cards, sections, badges, view overrides) is not rewritten.
- The editor diagnosis warns when an area sensor or a configured option entry is dropped because of the label.
- Maintenance: label detection lives in one helper (`hasDashboardExclusionLabel`) used by the Registry, the editor and the diagnosis.

## 1.44.0

- Fix: the temperature and humidity sensors assigned in the Home Assistant area settings now always appear as room header badges and on the overview area card, even when they carry the `no_dboard` label, a config/diagnostic category or sit in a room hidden list. Only entities hidden or disabled in Home Assistant, or without a state, are left out. Previously such a room silently showed no temperature.
- The editor diagnosis explains these sensors: a warning when an assigned sensor cannot be shown (no state, hidden or disabled), and a note when it is shown as room badge although the dashboard hides it elsewhere.
- Room badges for low batteries follow `battery_critical_threshold` instead of a fixed 20 %.
- Maintenance: the room view and the editor badge list now share one sensor classifier (`classifyBadgeSensor`), so they can no longer disagree about which sensors become automatic badges.

## 1.43.0

- Room badges show every motion and occupancy/presence sensor of a room, one per device, instead of only the first one: a hallway with motion sensors on the ground and upper floor now shows both. A camera's motion/person/vehicle/animal entities still collapse into one badge. Curating the type in the editor keeps working as before.

## 1.42.0

- New opt-in room block **Helpers & controls** (`show_helpers_section_in_rooms`): helpers (`input_boolean`, `input_number`, `input_select`, `input_button`, `input_datetime`, `input_text`, `timer`, `counter`) and user-facing `select`, `number`, `button`, `siren` and `remote` entities assigned to a room were previously not shown in its room view at all.
- New opt-in room block **Detectors & sensors** (`show_sensors_section_in_rooms`): motion, occupancy, presence, moisture, smoke, gas, carbon monoxide, vibration, tamper, safety and problem binary sensors as tiles with their last change. Room badges are unchanged.
- New opt-in overview section **Active timers** (`show_timers_section`): every running or paused timer, hidden live while no timer runs; it is added to an existing free layout automatically when enabled.
- Fix: the room section order editor now lists the Misc block for rooms that only contain humidifiers, valves or water heaters.
- The pollen card title is translated (it was hardcoded in English).
- Performance: the lights/covers group, batteries, camera and video tip cards moved from the eager `core` chunk to the `views` chunk (core about 172 KB → 129 KB raw, 39 KB → 32 KB brotli); both chunks still load before `generate()` resolves.
- Maintenance: the area options and custom content editor panels moved out of `StrategyEditor.ts` (about 3,700 → 3,200 lines), helpers used only inside their module are no longer exported, fewer `any` types in the Lovelace and room view types, 13 unused translation keys removed, and a new `scripts/find-unused-translations.mjs` audit tool.

## 1.41.1

- Housekeeping without behavior changes: the unused `EditableCard` and inline-editor helper (never imported, so never part of the bundle) are removed, the maintenance sensor discovery builds each search text once instead of repeating it in filters and the sort comparator, and the TypeScript-ESLint and Playwright tooling is updated within its current major version (Prettier stays at 3.8.x because 3.10 reformats about 14 existing files).
- Documentation: the changelog covers 1.39.0 to 1.41.0, the README mentions `hd_url`, and the development workflow explains the Windows test and line-ending pitfalls.

## 1.41.0

- `camera_webrtc_streams` accepts `hd_url`: the grid card keeps the light `url` stream and a tile opens the heavy stream (for example 4K) in a `browser_mod` popup on tap, so at most one heavy stream is decoded at a time.

## 1.40.2

- The `webrtc` camera renderer uses smooth-playback defaults (`mode: webrtc,mse`, muted, `intersection: 0.5`, `background: false`), all overridable per camera in `camera_webrtc_streams`. The documentation explains how to connect RTSP/go2rtc sources such as cctv-viewer.

## 1.40.1

- CI only: the version release workflow no longer repeats typecheck, lint, and tests that CI already ran on the same commit, and it is started manually only instead of on every merge that changes `package.json`.

## 1.40.0

- Editor: a search field over all options with a "changed from default" filter.
- Editor diagnostics: a `redundant_exclusion` hint for hidden-list entries that Home Assistant data already excludes (label, hidden/disabled, config/diagnostic category, or control by a visible Better Thermostat/climate group wrapper).
- Built-in weather, forecast and alarm blocks in the free weather start layout accept a `title`.

## 1.39.0

- New option `hide_grouped_climate_members` (default on): thermostats that Better Thermostat or a climate group already controls are hidden so the same radiator is not shown twice; the controlling entity stays visible.
- With `hide_unavailable_entities`, `unknown` is treated as a normal state for button, scene, event, input_button and siren entities; only `unavailable` hides them.
- Six unused editor translation keys are removed.

## 1.38.0

- New overview sections, all opt-in and placeable in the section order: **Quick actions** (`quick_action_entities`: scenes, scripts, buttons and automations run on tap, other entities toggle), **Now playing** (`show_media_section`: every active media player, hidden live while idle) and **Recent activity** (`show_activity_section`: latest motion, door, window and lock events via the logbook; the `no_seclog` label excludes entities). Enabling one adds it to an existing free layout automatically.
- New **windows summary** (`show_windows_summary`) that counts open window contacts and motorized windows separately from the security summary.
- New **energy view** (`show_energy_view`, path `energy`) with the highest current consumers and the power, energy, water and gas sensors of each room. The view strategy `ll-strategy-dashboard-strategy-view-energy` is additive.
- Climate view: optional **humidity and CO₂ alerts** (`show_climate_air_quality`, `climate_humidity_threshold`, `climate_co2_threshold`) evaluated live by Lovelace conditions, and the target temperature is shown next to the current one.
- The updates badge opens the maintenance view when it is enabled, otherwise Settings → Updates as before.
- Video tips now show their title with a watch link and a working "seen" button (stored per browser) in all five languages; the card no longer uses `innerHTML`.
- Editor: the overview, summary, favorites and room pin panels moved out of `StrategyEditor` into focused panel modules (the editor host shrinks from about 4,800 to about 3,600 lines). Sections and their switches are generated from the section registry, a new "Overview sections" panel exposes every section switch, section headings, the power badge entity and the agenda/todo entity lists, and the favorites, room pin and quick action lists share one component.
- German translations use proper umlauts instead of ASCII transliterations; the dashboard picker description is English.
- `.gitattributes` now enforces LF for TypeScript, JSON and workflow files so `npm run format:check` also passes on Windows checkouts.

## 1.37.2

- Entities of child devices without their own area now resolve to the parent device's area everywhere. Lights and battery area grouping, the security and CCTV views, and room pins previously ignored the parent and showed such entities as unassigned, while room views already placed them correctly.
- Reduce per-update work in the reactive cards: summary and battery cards no longer copy the full sensor candidate lists on every Home Assistant state update, the membership check skips unchanged state objects and runs once per update cycle, and repeated localization setup is skipped while the language is unchanged.
- The video tip card renders only when the language changes instead of rebuilding its content on every state update.
- Translation lookups return the key instead of an object when the key names a translation group, and the battery sort order is stable for non-numeric states.

## 1.37.1

- Repository cleanup without behavior changes: remove unused helper exports, the unused changelog-generator templates and Codacy configuration, and the `ts-node` development dependency.
- Convert the documentation recordings from GIF/PNG to WebP (about 29 MB to about 11 MB).
- `npm run build-dev` and `npm run watch` now write to the ignored `dist-dev/` folder instead of clearing the tracked `dist/` release artifacts.

## 1.37.0

- Adapt to the Home Assistant 2026.11 naming model ("device name + entity name"): room cards now also strip a leading device name from entity names (after the area name), keeping the full name when nothing meaningful would remain. Older Home Assistant versions are unaffected.

## 1.36.0

- Load non-English translations (`de`, `hu`, `pl`, `ru`) as on-demand chunks. English stays bundled as the fallback; the core chunk shrinks from about 383 KB to 160 KB. `generate()` waits for the active language, and cards and the editor refresh if a language arrives late.
- Complete the Russian translation (140 previously missing keys) and make the translation lint cover `ru`.
- Resolve all `npm audit` findings with a `minimatch` override and update development dependencies.
- Extract the custom views editor panel from `StrategyEditor`, replace remaining `any` casts in cards and view strategies, and add DOM tests for lights and covers group cards and the custom views panel.

## 1.35.1

- Update vulnerable development dependencies within the supported ranges and correct the YAML editor fallback message.
- Authenticate release asset verification in the manual release-build workflow.

## 1.35.0

- Add an opt-in slim summary layout for the default overview, optional hiding of completed to-dos, and direct navigation to editor panels.

## 1.34.1

- Fix async chunk loading when Home Assistant imports the entry while an unrelated card is the last script on the page; browser tests cover HACS and `/local/` resources.

## 1.34.0

- Clarify CCTV options, add keyboard room-stack ordering, Hungarian and Polish translations, and manual `/local/` chunk loading.

## 1.33.2

- Prevent unbounded card growth in the weather layout and wait for native area registration to avoid cold-start memory spikes.

## 1.33.0

- Reuse registry indexes and pooled native cards across dashboard generation and state updates; refresh relevant attributes, language and area metadata.
- Extend the existing editor diagnostics with cached YAML analysis, entity status classification, configuration paths and grouped layout/navigation hints.
- Add optional native camera pause while hidden (`camera_pause_when_hidden`, default `false`), with manual start/stop preservation and asynchronous cleanup.
- Improve mobile editor fields, readable summary labels and keyboard navigation; preserve custom YAML layouts and public strategy identifiers.
- Add synthetic large-household benchmarks, browser regression checks and bounded debug measurements. Refresh compatible development dependencies.

<a name="1.29.0"></a>
## [1.29.2](https://github.com/Cyberhunter88/dashboard-strategy/compare/v1.29.1...v1.29.2) (2026-09-03)


### Bug Fixes

* keep release version marker in bundle ([f179450](https://github.com/Cyberhunter88/dashboard-strategy/commit/f1794506af7773595eb8360d3ddfb191d2eed438))
* keep release version marker in bundle ([385e0a9](https://github.com/Cyberhunter88/dashboard-strategy/commit/385e0a981f24ad051800587f29f2051288b42db1))

## [1.29.1](https://github.com/Cyberhunter88/dashboard-strategy/compare/v1.29.0...v1.29.1) (2026-09-03)


### Bug Fixes

* pin release please action to valid commit ([1c0eb0d](https://github.com/Cyberhunter88/dashboard-strategy/commit/1c0eb0dfd4d46804e278820f4d273e2f527762d2))
* remove unused test file ([9672860](https://github.com/Cyberhunter88/dashboard-strategy/commit/9672860ad2a1c0e209bceaa015f758dcf5cb2038))

## [1.29.0] - 2026-09-03
### Bugfixes
- restore the historical opt-in behavior for search, agenda, climate, energy, plants, todos, vacuums, and overview maintenance sections
- keep the generated maintenance view capability-aware when usable maintenance data exists
- preserve grouped room views, technical-entity filtering, and generic camera activity handling

<a name="1.28.0"></a>
## [1.28.0] - 2026-09-03
### Features
- resolve overview, agenda, climate, maintenance, covers, plants, todo, and vacuum sections from live entity capabilities when options are unset
- filter calendar sections to calendars with current or upcoming events
- discover generic backup and non-sensitive technical status sensors for the maintenance view
- add camera-device activity logs only when matching motion or detection entities and logbook are available
- preserve explicit feature toggles, custom layouts, personal entity IDs, camera view overrides, and fork public identifiers

### Compatibility
- keep `show_camera_view` and `show_maintenance_summary` aliases and all existing HACS, strategy, view, and card identifiers

<a name="1.26.1"></a>
## [1.26.1] - 2026-08-14
### Bugfixes
- publish the complete code-split `dist` file set so HACS can load all runtime chunks
- trigger the release asset build for manually published GitHub releases

### Chores
- synchronize release metadata and documentation with the patch version

<a name="1.26.0"></a>
## [1.26.0] - 2026-08-14
### Features
- group lights, covers, and batteries by area and optionally by floor
- enable utility views independently from their overview summaries
- add an optional house-mode selector and safe room cover controls

### Bugfixes
- correct badge selection, entity editor filters, dual-lens cameras, and hidden security areas

### Chores
- update `js-yaml` to 4.3.1 and refresh compatible dependencies

<a name="1.24.0"></a>
## [1.24.0] - 2026-07-18
### Features
- add opt-in room sections for switches and smart outlets
- position custom views after generated or previously inserted views
- configure compact or picture-based area cards globally and per area

### Bugfixes
- prefer Ring live-view cameras over last-recording snapshot entities during per-device deduplication

### Compatibility
- preserve all public fork identifiers, custom element names, and the `/hacsfiles/dashboard-strategy/` resource path

<a name="1.23.1"></a>
## [1.23.1] - 2026-07-17
### Chores
- remove the accidentally tracked local worktree Gitlink from the repository

<a name="1.19.5"></a>
## [1.19.5] - 2026-07-04
### Performance
- reduce runtime JavaScript chunks and avoid unnecessary summary-card renders
- keep registry state, floor, and language data current without rebuilding lookup maps
- cache sorted area options in the strategy editor

### Stability
- report runtime chunk and strategy registration failures clearly
- invalidate pending native camera-card creation after disconnect
- add focused regression tests for registry visibility, ordering, and availability behavior

### Chores
- remove unused registry data and unreferenced image assets

<a name="1.18.2"></a>
## [1.18.2] - 2026-06-17
### Chores
- publish the merged inline editor and camera worktree snapshot on top of the current main branch
- rebuild bundled `dist/` assets for the 1.18.2 release

<a name="1.17.1"></a>
## [1.17.1] - 2026-06-14
### Bugfixes
- reapply the current camera visibility state after Home Assistant card helpers finish loading

<a name="1.17.0"></a>
## [1.17.0] - 2026-06-14
### Features
- add visibility-aware native Home Assistant camera streaming for room views
- add snapshot, on-demand, and visible-live camera modes to the strategy editor

### Performance
- default camera playback to on-demand streaming
- stop live streams outside the visible viewport and use fixed 16:9 previews

<a name="1.15.7"></a>
## [1.15.7] - 2026-06-05
### Bugfixes
- rebuild the registry when config- or device-based visibility inputs change
- honor hidden_by and disabled_by consistently in registry-backed filters
- restore UPS room blocks and wire the room badge toggles for window and door contacts

<a name="1.15.6"></a>
## [1.15.6] - 2026-06-04
### Chores
- remove unused weather-start editor methods left over from the previous block override UI
- simplify weather-start availability checks that were already always enabled by auto-detection
- share the editable-card config parser between overview, section, and area custom cards
- add an npm typecheck script for repeatable TypeScript validation

<a name="1.15.5"></a>
## [1.15.5] - 2026-06-04
### Chores
- localize the Home Assistant card-editor labels in the strategy editor
- remove unused editor helper methods left over from the card-picker migration

<a name="1.15.4"></a>
## [1.15.4] - 2026-06-04
### Bugfixes
- remove the dashboard floating edit button and inline card wrappers
- move existing custom card editing into the normal strategy editor via Home Assistant's card editor

<a name="1.15.3"></a>
## [1.15.3] - 2026-06-04
### Bugfixes
- keep simple generated tile cards half-width while wrapped by the inline editor

<a name="1.15.2"></a>
## [1.15.2] - 2026-06-04
### Bugfixes
- navigate area cards on tablet touch/pointer taps instead of relying only on desktop click events

<a name="1.15.1"></a>
## [1.15.1] - 2026-06-04
### Bugfixes
- render wrapped dashboard cards after the editable-card shadow DOM is ready
- support native and custom card fallback rendering when Home Assistant card helpers are not available

<a name="1.15.0"></a>
## [1.15.0] - 2026-06-04
### Features
- add inline editing for generated strategy cards using Home Assistant's standard card editor
- persist generated-card overrides in the strategy configuration so automatic dashboard generation stays active

<a name="1.14.4"></a>
## [1.14.4] - 2026-06-04
### Bugfixes
- keep simple room tiles half-width when unavailable hiding is active

<a name="1.14.3"></a>
## [1.14.3] - 2026-06-04
### Bugfixes
- preserve sections grid layout while hiding unavailable entities
- keep area card navigation reliable during long dashboard sessions

<a name="1.14.1"></a>
## [1.14.1] - 2026-06-04
### Bugfixes
- hide empty generated sections while unavailable entities are hidden

<a name="1.14.0"></a>
## [1.14.0] - 2026-06-04
### Bugfixes
- stabilize tablet area navigation by letting Home Assistant's native area card handle room navigation

<a name="1.13.11"></a>
## [1.13.11] - 2026-06-04
### Bugfixes
- let the native Home Assistant area card own room navigation so returning to the overview keeps area taps working

<a name="1.13.10"></a>
## [1.13.10] - 2026-06-04
### Bugfixes
- route wrapped area card taps through Home Assistant's action handler and avoid blocking normal card taps as feature-button clicks

<a name="1.13.9"></a>
## [1.13.9] - 2026-06-04
### Bugfixes
- navigate from wrapped area cards even when the native Home Assistant area card consumes click events internally

<a name="1.13.8"></a>
## [1.13.8] - 2026-06-04
### Bugfixes
- create wrapped native area cards through Home Assistant card helpers so they stay rendered after HA lifecycle updates

<a name="1.13.7"></a>
## [1.13.7] - 2026-06-04
### Bugfixes
- render area cards reliably when Home Assistant upgrades the native area card element after the dashboard strategy wrapper is created

<a name="1.13.6"></a>
## [1.13.6] - 2026-06-04
### Bugfixes
- keep weather start clock, date, summaries, and weather cards in a stable stacked column

<a name="1.13.3"></a>
## [1.13.3] - 2026-06-03
### Bugfixes
- hide unavailable entity cards via conditional wrappers, including nested `card` configs
- refresh README and HACS info text for current features and label naming

<a name="1.10.1"></a>
## [1.10.1] - 2026-06-02
### Bugfixes
- update editor tutorial asset links to the fork repository

### Chores
- add Codex Security scan report with no reportable findings
- ignore local `.worktrees/` directories

<a name="1.10.0"></a>
## [1.10.0] - 2026-06-02
### Features
- pin individual areas to the top navigation bar [`11cc6b5`](https://github.com/Cyberhunter88/dashboard-strategy/commit/11cc6b5)

### Chores
- release v1.10.0 [`75a60f2`](https://github.com/Cyberhunter88/dashboard-strategy/commit/75a60f2)

<a name="1.9.13"></a>
## [1.9.13] - 2026-06-02
### Bugfixes
- update all fork references from TheRealSimon42 to Cyberhunter88 ([#14](https://github.com/Cyberhunter88/dashboard-strategy/issues/14)) [`8b476f8`](https://github.com/Cyberhunter88/dashboard-strategy/commit/8b476f8)

### Chores
- release v1.9.13 [`38d0874`](https://github.com/Cyberhunter88/dashboard-strategy/commit/38d0874)

<a name="1.9.12"></a>
## [1.9.12] - 2026-06-02
### Chores
- release v1.9.12 [`ff0b057`](https://github.com/Cyberhunter88/dashboard-strategy/commit/ff0b057)

<a name="1.9.11"></a>
## [1.9.11] - 2026-06-02
### Chores
- release v1.9.11 [`d18de73`](https://github.com/Cyberhunter88/dashboard-strategy/commit/d18de73)

<a name="1.9.10"></a>
## [1.9.10] - 2026-06-02
### Chores
- release v1.9.10 [`f702455`](https://github.com/Cyberhunter88/dashboard-strategy/commit/f702455)

<a name="1.9.9"></a>
## [1.9.9] - 2026-06-02
### Chores
- release v1.9.9 [`ece63b2`](https://github.com/Cyberhunter88/dashboard-strategy/commit/ece63b2)

<a name="1.9.8"></a>
## [1.9.8] - 2026-06-02
### Chores
- release v1.9.8 [`ddd5c53`](https://github.com/Cyberhunter88/dashboard-strategy/commit/ddd5c53)

<a name="1.9.7"></a>
## [1.9.7] - 2026-06-02
### Chores
- release v1.9.7 [`c18cfe3`](https://github.com/Cyberhunter88/dashboard-strategy/commit/c18cfe3)

<a name="1.9.6"></a>
## [1.9.6] - 2026-06-02
### Chores
- release v1.9.6 [`291e017`](https://github.com/Cyberhunter88/dashboard-strategy/commit/291e017)

<a name="1.9.5"></a>
## [1.9.5] - 2026-06-02
### Chores
- release v1.9.5 [`2ccb7bc`](https://github.com/Cyberhunter88/dashboard-strategy/commit/2ccb7bc)

<a name="1.9.4"></a>
## [1.9.4] - 2026-06-01
### Chores
- release v1.9.4 [`1378606`](https://github.com/Cyberhunter88/dashboard-strategy/commit/1378606)

<a name="1.9.3"></a>
## [1.9.3] - 2026-06-01
### Chores
- release v1.9.3 [`550c893`](https://github.com/Cyberhunter88/dashboard-strategy/commit/550c893)

<a name="1.9.2"></a>
## [1.9.2] - 2026-06-01
### Chores
- release v1.9.2 [`dd82c06`](https://github.com/Cyberhunter88/dashboard-strategy/commit/dd82c06)

<a name="1.9.1"></a>
## [1.9.1] - 2026-06-01
### Chores
- release v1.9.1 [`7d32616`](https://github.com/Cyberhunter88/dashboard-strategy/commit/7d32616)

<a name="1.9.0"></a>
## [1.9.0] - 2026-06-01
### Features
- visual card picker dialog in the editor [`26a5da1`](https://github.com/Cyberhunter88/dashboard-strategy/commit/26a5da1)

### Chores
- bump version to 1.9.0 [`20f2cd2`](https://github.com/Cyberhunter88/dashboard-strategy/commit/20f2cd2)

### Documentation
- update CLAUDE.md for v1.9.0 visual card picker [`a83a673`](https://github.com/Cyberhunter88/dashboard-strategy/commit/a83a673)

<a name="1.8.0"></a>
## [1.8.0] - 2026-06-01
### Features
- per-block YAML override for the weather_start layout [`69b2395`](https://github.com/Cyberhunter88/dashboard-strategy/commit/69b2395)

### Documentation
- update CLAUDE.md for v1.8.0 weather_start YAML overrides [`21ee46b`](https://github.com/Cyberhunter88/dashboard-strategy/commit/21ee46b)

<a name="1.7.0"></a>
## [1.7.0] - 2026-06-01
### Features
- reorderable blocks for the weather_start layout via weather_start_order [`bbd3f12`](https://github.com/Cyberhunter88/dashboard-strategy/commit/bbd3f12)

<a name="1.6.12"></a>
## [1.6.12] - 2026-06-01
### Bugfixes
- match weather_start date card design to the native clock card [`e7275f4`](https://github.com/Cyberhunter88/dashboard-strategy/commit/e7275f4)

<a name="1.6.11"></a>
## [1.6.11] - 2026-06-01
### Bugfixes
- fix weather_start clock digital style and button-card date rendering [`68d68f7`](https://github.com/Cyberhunter88/dashboard-strategy/commit/68d68f7)

### Chores
- release v1.6.11 [`6ec2340`](https://github.com/Cyberhunter88/dashboard-strategy/commit/6ec2340)

### Documentation
- update CLAUDE.md for v1.6.11 clock/date fixes [`b383c79`](https://github.com/Cyberhunter88/dashboard-strategy/commit/b383c79)

<a name="1.6.10"></a>
## [1.6.10] - 2026-06-01
### Bugfixes
- replace style blocks in markdown cards ([#11](https://github.com/Cyberhunter88/dashboard-strategy/issues/11)) [`a34c730`](https://github.com/Cyberhunter88/dashboard-strategy/commit/a34c730)

### Documentation
- update CLAUDE.md for v1.6.10 style tag sanitization fix [`85341c9`](https://github.com/Cyberhunter88/dashboard-strategy/commit/85341c9)

<a name="1.6.9"></a>
## [1.6.9] - 2026-06-01
### Chores
- release v1.6.9 with markdown style parsing fix and 32px spacing between floor groups in columns [`f6e0580`](https://github.com/Cyberhunter88/dashboard-strategy/commit/f6e0580)

<a name="1.6.8"></a>
## [1.6.8] - 2026-06-01
### Chores
- release v1.6.8 with centered clock/date, custom sizes, and stable grouping for Keller/Weitere Bereiche columns [`5901490`](https://github.com/Cyberhunter88/dashboard-strategy/commit/5901490)

<a name="1.6.7"></a>
## [1.6.7] - 2026-06-01
### Features
- configurable clock/date font sizes in the weather_start layout [`87b4bd5`](https://github.com/Cyberhunter88/dashboard-strategy/commit/87b4bd5)

### Chores
- bump version to v1.6.7 [`3e6220c`](https://github.com/Cyberhunter88/dashboard-strategy/commit/3e6220c)

### Documentation
- update CLAUDE.md for v1.6.7 clock_size/date_size [`4447a01`](https://github.com/Cyberhunter88/dashboard-strategy/commit/4447a01)

<a name="1.6.6"></a>
## [1.6.6] - 2026-06-01
### Bugfixes
- fix eight code review findings [`8b36716`](https://github.com/Cyberhunter88/dashboard-strategy/commit/8b36716)

### Chores
- version bump 1.6.5 to 1.6.6 [`637e8b5`](https://github.com/Cyberhunter88/dashboard-strategy/commit/637e8b5)

### Documentation
- update CLAUDE.md for completed v1.6.6 features [`e5e5454`](https://github.com/Cyberhunter88/dashboard-strategy/commit/e5e5454)

<a name="1.6.5"></a>
## [1.6.5] - 2026-06-01
### Features
- add weather start page layout [`1e87629`](https://github.com/Cyberhunter88/dashboard-strategy/commit/1e87629)

<a name="1.6.4"></a>
## [1.6.4] - 2026-06-01
### Chores
- improve editor room block grouping [`3c8c856`](https://github.com/Cyberhunter88/dashboard-strategy/commit/3c8c856)
- release v1.6.4 [`8775817`](https://github.com/Cyberhunter88/dashboard-strategy/commit/8775817)

<a name="1.6.3"></a>
## [1.6.3] - 2026-06-01
### Chores
- release v1.6.3 [`57502c5`](https://github.com/Cyberhunter88/dashboard-strategy/commit/57502c5)

<a name="1.6.2"></a>
## [1.6.2] - 2026-06-01
### Chores
- release v1.6.2 [`5d308e0`](https://github.com/Cyberhunter88/dashboard-strategy/commit/5d308e0)

<a name="1.6.1"></a>
## [1.6.1] - 2026-06-01
### Features
- add area custom section support [`6bcdf17`](https://github.com/Cyberhunter88/dashboard-strategy/commit/6bcdf17)

### Chores
- release v1.6.1 [`a0c9aef`](https://github.com/Cyberhunter88/dashboard-strategy/commit/a0c9aef)

<a name="1.6.0"></a>
## [1.6.0] - 2026-06-01
### Features
- add area custom section support [`ed83351`](https://github.com/Cyberhunter88/dashboard-strategy/commit/ed83351)

<a name="1.5.0"></a>
## [1.5.0] - 2026-06-01
### Features
- custom overview sections and room stack ordering [`3460f9d`](https://github.com/Cyberhunter88/dashboard-strategy/commit/3460f9d)
- forward-compatible stack ordering helper [`6d5e8cd`](https://github.com/Cyberhunter88/dashboard-strategy/commit/6d5e8cd)
- room stack type definitions and default stack order [`718437f`](https://github.com/Cyberhunter88/dashboard-strategy/commit/718437f)

### Documentation
- design spec for reorderable stacks in room views [`874f8ae`](https://github.com/Cyberhunter88/dashboard-strategy/commit/874f8ae)

<a name="1.4.0"></a>
## [1.4.0] - 2026-06-01
### Features
- per-area custom cards in room views with top/bottom placement [`27d90db`](https://github.com/Cyberhunter88/dashboard-strategy/commit/27d90db)
- add per-area custom card UI subsection in the editor [`bacbcef`](https://github.com/Cyberhunter88/dashboard-strategy/commit/bacbcef)
- add per-area custom card config handlers [`a79080b`](https://github.com/Cyberhunter88/dashboard-strategy/commit/a79080b)
- add area custom card editor translations in German and English [`6884c62`](https://github.com/Cyberhunter88/dashboard-strategy/commit/6884c62)

### Chores
- release 1.4.0 per-area custom cards in room views [`1f45d47`](https://github.com/Cyberhunter88/dashboard-strategy/commit/1f45d47)

### Documentation
- design and implementation plan for custom cards in room views [`eb4f403`](https://github.com/Cyberhunter88/dashboard-strategy/commit/eb4f403)

<a name="1.3.4-beta.11"></a>
## [1.3.4-beta.11] - 2026-06-01
### Features
- UPS/USV auto-detection in room views via show_ups_in_rooms [`17219bd`](https://github.com/Cyberhunter88/dashboard-strategy/commit/17219bd)

### Documentation
- update README after UPS/USV room view changes [`8ffe650`](https://github.com/Cyberhunter88/dashboard-strategy/commit/8ffe650)

<a name="1.3.4-beta.10"></a>
## [1.3.4-beta.10] - 2026-06-01
### Features
- rename fork to dashboard-strategy to avoid global custom-element collisions with upstream [`9c7e466`](https://github.com/Cyberhunter88/dashboard-strategy/commit/9c7e466)

### Bugfixes
- stop gitignoring the entry file so HACS can find it [`7f66a8e`](https://github.com/Cyberhunter88/dashboard-strategy/commit/7f66a8e)

### Documentation
- clean up README HTML and sections [`228e648`](https://github.com/Cyberhunter88/dashboard-strategy/commit/228e648)

<a name="1.3.4-beta.9"></a>
## [1.3.4-beta.9] - 2026-06-01
> ⚠️ Pre-Release / Beta. Diese Liste ist noch unvollständig — weitere Beta-Änderungen werden hier ergänzt.

### Features
- security view headings: emojis replaced with MDI icons

<a name="1.3.3"></a>
## [1.3.3] - 2026-04-10
### Features
- video tutorial links in editor for custom cards/badges/views [`333596a`](https://github.com/TheRealSimon42/dashboard-strategy/commit/333596aed40891e708d70efe5f930b9e7425a145)


<a name="1.3.2"></a>
## [1.3.2] - 2026-04-10
### Bugfixes
- show all door/window contact badges in room views ([#116](https://github.com/TheRealSimon42/dashboard-strategy/issues/116)) [`87f5fde`](https://github.com/TheRealSimon42/dashboard-strategy/commit/87f5fdefd618962668ddb9178a159db179513071)

### Chores
- bump version to 1.3.2 [`ff6e661`](https://github.com/TheRealSimon42/dashboard-strategy/commit/ff6e661dbf4847d781ba5cb6c02881345e8f8e27)


<a name="1.3.1"></a>
## [1.3.1] - 2026-04-10
### Features
- configurable alert icons on area cards ([#114](https://github.com/TheRealSimon42/dashboard-strategy/issues/114)) [`cdd5035`](https://github.com/TheRealSimon42/dashboard-strategy/commit/cdd5035b2455e6a009bf63e282a5e23fa65db5aa)
- smoke/gas detectors in security view and room badges ([#104](https://github.com/TheRealSimon42/dashboard-strategy/issues/104)) [`fa1f4ba`](https://github.com/TheRealSimon42/dashboard-strategy/commit/fa1f4ba211cbe16312e269f6fb519c7bd532e8ee)

### Bugfixes
- use absolute URLs for images so they render in HACS [`fb8c7a3`](https://github.com/TheRealSimon42/dashboard-strategy/commit/fb8c7a3518ebeca96748f91d61c0796bb1a58d0d)

### Chores
- release v1.3.1 [`32c2120`](https://github.com/TheRealSimon42/dashboard-strategy/commit/32c2120b1ec9caca7ac877ff403006eb80bf781d)

### Documentation
- clarify setup steps and raw editor exit flow ([#100](https://github.com/TheRealSimon42/dashboard-strategy/issues/100)) [`7bd36de`](https://github.com/TheRealSimon42/dashboard-strategy/commit/7bd36deb9032689a1b00d1b534289e265e6774ed)


<a name="1.3.0"></a>
## [1.3.0] - 2026-04-09
### Features
- add Aqara camera support in room views [`4d9b758`](https://github.com/TheRealSimon42/dashboard-strategy/commit/4d9b7580f152f0187da119237e0439349b456ad6)
- make clock and summary cards individually toggleable [`4276063`](https://github.com/TheRealSimon42/dashboard-strategy/commit/42760633d642deb6561381817cf62f72a747d475)
- add option to use HA native area sorting [`e240994`](https://github.com/TheRealSimon42/dashboard-strategy/commit/e240994af4a2a435a03aec43f8da8d51b0fb61b8)
- group lights by floor with per-floor batch actions [`f44bbfe`](https://github.com/TheRealSimon42/dashboard-strategy/commit/f44bbfe6192b08d3ee6850e3c28cfc4291628373)
- add climate summary card and climate view strategy [`4bb3b38`](https://github.com/TheRealSimon42/dashboard-strategy/commit/4bb3b38a835268f29d62d3bcf13ea2f6819f4b2a)
- configurable battery thresholds in editor [`7b7733b`](https://github.com/TheRealSimon42/dashboard-strategy/commit/7b7733b6009dfe2df89916b259b8ea73f9fd1a28)
- batch light on/off badges in room views [`cc31dd7`](https://github.com/TheRealSimon42/dashboard-strategy/commit/cc31dd705cfaa3acfaae65b0be4697076b1df4fd)
- custom cards, editor improvements, README overhaul [`99ee156`](https://github.com/TheRealSimon42/dashboard-strategy/commit/99ee1562a0449ee6bb2b2b7b5be13288f3d85be3)
- show automations and scripts in room views [`24c9ed0`](https://github.com/TheRealSimon42/dashboard-strategy/commit/24c9ed0f8a7d130e0ddd3d10bde9f2066920b2e2)
- partially open covers group in covers view [`716f012`](https://github.com/TheRealSimon42/dashboard-strategy/commit/716f012559a942705dda71b7b3b6f7cc70003471)
- separate awnings from covers with own group and labels [`ed1baa8`](https://github.com/TheRealSimon42/dashboard-strategy/commit/ed1baa8c22cfddad4a1be6912216c4ac34fa3a52)
- custom badges in overview header via YAML [`e77c9ea`](https://github.com/TheRealSimon42/dashboard-strategy/commit/e77c9ea69608244d6485c68b986e15d17b169b50)
- window/door contact badges and absolute humidity in room views [`89f0d5d`](https://github.com/TheRealSimon42/dashboard-strategy/commit/89f0d5d74a809fbed1c9561528c2476ac426578a)
- configurable state_content for favorites and room pins [`7c64bee`](https://github.com/TheRealSimon42/dashboard-strategy/commit/7c64bee6a0e9a651e954eb14d46688c05ae13a24)
- add i18n support with German and English translations [`9c313a2`](https://github.com/TheRealSimon42/dashboard-strategy/commit/9c313a2b861d2a78273de3d708b67a78d62ea00b)
- optional switch controls on area cards [`d82743c`](https://github.com/TheRealSimon42/dashboard-strategy/commit/d82743c006e216a7bf540073fc75583e45290df8)

### Bugfixes
- hide overview heading when clock and alarm are both off [`a9ad523`](https://github.com/TheRealSimon42/dashboard-strategy/commit/a9ad5231d04f9464ecbbd504ba33cfdbb685bbee)
- skip overview section entirely when all cards are disabled [`102e573`](https://github.com/TheRealSimon42/dashboard-strategy/commit/102e573587cc604d00ca5f041565fa824ef3efad)
- set area cards to full column width for consistent sizing [`bc35e44`](https://github.com/TheRealSimon42/dashboard-strategy/commit/bc35e44aae3c6bc2982446b776ce46f4a67521f3)
- add content hashes to chunk filenames for cache busting [`470e7cd`](https://github.com/TheRealSimon42/dashboard-strategy/commit/470e7cd1974ace29649cc904113394bd0386e79c)
- skip non-percentage battery sensors in threshold comparison [`bfa1bb3`](https://github.com/TheRealSimon42/dashboard-strategy/commit/bfa1bb379bb4d73b7436c4075eb8a6b51de45f60)
- hide utility views when their summary is disabled [`fce50b6`](https://github.com/TheRealSimon42/dashboard-strategy/commit/fce50b604e779f22f5c41123ad25ffd990a53505)
- respect HA floor order for area and light grouping [`39b35a7`](https://github.com/TheRealSimon42/dashboard-strategy/commit/39b35a7b187ec9773854fef503bc0527d9527b38)
- treat unavailable/unknown battery sensors as critical [`b6c28b9`](https://github.com/TheRealSimon42/dashboard-strategy/commit/b6c28b9fd959ed6980efec889d2ad349416d61c5)
- only show area-assigned temp/humidity badges in room views [`628c460`](https://github.com/TheRealSimon42/dashboard-strategy/commit/628c460c88d14409136fcde1df0fe69d8ba7a47c)
- add warning text for switch toggle, fix JSON escape [`2c9a47c`](https://github.com/TheRealSimon42/dashboard-strategy/commit/2c9a47ce587a639b48a26e21cc24fde3a68d4b13)

### Chores
- add Prettier, EditorConfig, HACS validation workflow [`81f6228`](https://github.com/TheRealSimon42/dashboard-strategy/commit/81f622822b3b61db52ade59392038c14b2d91372)
- add pull request template with test checklist [`1506bfb`](https://github.com/TheRealSimon42/dashboard-strategy/commit/1506bfbede09ea5526dbf1cbdd6f505891c59c1b)
- add ESLint with TypeScript support, fix all findings [`3f1c8b1`](https://github.com/TheRealSimon42/dashboard-strategy/commit/3f1c8b11c16bb720eb4344220126f5d53bf07d38)
- update editor bundle after ESLint fixes [`0e1952b`](https://github.com/TheRealSimon42/dashboard-strategy/commit/0e1952b5c5f9099c7402dc1701a3180e310c9f7d)
- update dist bundles for v1.3.0-beta.1 [`82cc486`](https://github.com/TheRealSimon42/dashboard-strategy/commit/82cc486f0c6062f2755660d076919b9fd8d71bf9)
- add .DS_Store to .gitignore [`795d102`](https://github.com/TheRealSimon42/dashboard-strategy/commit/795d102b1619c3b90e3b0b84a3ba5a6d851e8061)
- add issue templates for bug reports and feature requests [`9976354`](https://github.com/TheRealSimon42/dashboard-strategy/commit/997635422f577ec6e06213c75f0730148dcc9708)
- disable blank issues, require template selection [`9158b61`](https://github.com/TheRealSimon42/dashboard-strategy/commit/9158b617a592df4cf169e70156e102bfd3a2de07)
- release v1.3.0 [`c64195c`](https://github.com/TheRealSimon42/dashboard-strategy/commit/c64195c32de310a5beee0fe9ccde3b172a0cb075)

### Documentation
- add video thumbnail to README, update chunk sizes [`fd7e921`](https://github.com/TheRealSimon42/dashboard-strategy/commit/fd7e92187614d3c811e93aa101c37e3e860a117f)
- add CLAUDE.md to repository [`1149188`](https://github.com/TheRealSimon42/dashboard-strategy/commit/1149188f1fd8926a4666ae66b85a8b1b7864ba8c)
- add prerequisites section with setup guidance [`7897167`](https://github.com/TheRealSimon42/dashboard-strategy/commit/7897167751abecf8b867bd34452acb678f045692)
- add no_dboard label screenshot to prerequisites [`2ea6760`](https://github.com/TheRealSimon42/dashboard-strategy/commit/2ea6760d7ed7cf31c766b7bb0a37c690289ee6e5)
- use proper umlauts, expand entity visibility guidance [`b02ae22`](https://github.com/TheRealSimon42/dashboard-strategy/commit/b02ae2250a9b8ca03f186d77b2639659b30b070d)
- use proper umlauts, expand entity visibility guidance [`d703a14`](https://github.com/TheRealSimon42/dashboard-strategy/commit/d703a143aa2f234c2e870b014cfe9064c85c5e7c)
- fix label name from no_dboard to no-dboard [`897eb11`](https://github.com/TheRealSimon42/dashboard-strategy/commit/897eb112e660d48f667cac950dab6c726d09ea85)
- explain temperature/humidity sensor assignment for area cards [`0ff8045`](https://github.com/TheRealSimon42/dashboard-strategy/commit/0ff80451eba03adc7a9d9922b50fd8426c6c9b0a)
- add partially open covers, automations/scripts to README [`1ab1763`](https://github.com/TheRealSimon42/dashboard-strategy/commit/1ab176344351fc87ecf5def765f3338fc319b620)
- add HACS migration troubleshooting guide [`bee32d2`](https://github.com/TheRealSimon42/dashboard-strategy/commit/bee32d21fce1ec9323690b2a94cf0ac3719cf14c)
- add i18n section to README and update chunk sizes [`780580a`](https://github.com/TheRealSimon42/dashboard-strategy/commit/780580a1053e942a526b316ac1b15f07307a5536)
- update CLAUDE.md — add i18n to completed, remove resolved bug [#20](https://github.com/TheRealSimon42/dashboard-strategy/issues/20) [`2b4ac81`](https://github.com/TheRealSimon42/dashboard-strategy/commit/2b4ac81df77f84432175d667dfd9147b066783a4)

### 

(two separate toggles, default off)
- Auto-detect absolute humidity sensors (g/m³) as blue badges

in room views (Thermal Comfort integration support)
- README updated with new options

with configurable heading and icon
- Editor: reorganize sections with visual separators (Übersicht,

Bereiche & Räume, Erweiterte Funktionen), group battery options

under battery summary checkbox
- README: complete rewrite with all features documented, GIF

animations for key workflows, troubleshooting section,

collapsible architecture section, full config reference table
- Version bump to v1.3.0-beta.9


<a name="1.2.0"></a>
## [1.2.0] - 2026-04-08
### Features
- custom views with YAML editor support [`7061216`](https://github.com/TheRealSimon42/dashboard-strategy/commit/7061216ab760193e22683602cd98b8df988fa4fd)
- add performance debug logging via ?s42_debug=true query parameter [`cbb3892`](https://github.com/TheRealSimon42/dashboard-strategy/commit/cbb3892ed05f35ff511ce91db8240b3b50810d38)
- show location state on person badges [`2c87989`](https://github.com/TheRealSimon42/dashboard-strategy/commit/2c87989edf88b4319ee5117d93d0cb43c3a77376)

### Chores
- bump version to v1.2.0-beta.2 [`29843cb`](https://github.com/TheRealSimon42/dashboard-strategy/commit/29843cb6e6d576d3f07a11494628d9e6caac0cbb)
- rebuild production bundle [`c5e581f`](https://github.com/TheRealSimon42/dashboard-strategy/commit/c5e581fa715365791d5a437857a319bd83add640)
- bump version to v1.2.0 [`72a7d84`](https://github.com/TheRealSimon42/dashboard-strategy/commit/72a7d84979ad08a9f19c6384decde4e9a68bdcee)

### Documentation
- add js-yaml credit to README [`4fd3920`](https://github.com/TheRealSimon42/dashboard-strategy/commit/4fd39203c4149127b46480bdfab9e583092f42a1)
- add Claude as co-author in credits [`9160fb6`](https://github.com/TheRealSimon42/dashboard-strategy/commit/9160fb672ecefc27886ac4fb7d4c5d5788c4ca19)
- streamline README from ~840 to ~140 lines [`3be08b6`](https://github.com/TheRealSimon42/dashboard-strategy/commit/3be08b695f5a5975af75366054c09188eb8f058d)
- document performance-critical area-card patterns in README [`216369b`](https://github.com/TheRealSimon42/dashboard-strategy/commit/216369be9fc2d2082391836bfdeacb40d9569b6e)


<a name="1.1.0"></a>
## [1.1.0] - 2026-04-06
### Features
- add option to hide covers summary card [`2407061`](https://github.com/TheRealSimon42/dashboard-strategy/commit/2407061e62a1ee92f1eeaf2f085a75825af9aee3)
- add room pins feature to display custom entities in assigned rooms [`7a1977b`](https://github.com/TheRealSimon42/dashboard-strategy/commit/7a1977b689f157bbced2e7caf90dfcebc7dc5de8)
- add weather card toggle in editor [`f5a2da6`](https://github.com/TheRealSimon42/dashboard-strategy/commit/f5a2da695e8355dd6bdd5e03cce673b2fa2d761c)
- split subviews option into separate summary and room view controls [`2fc6a80`](https://github.com/TheRealSimon42/dashboard-strategy/commit/2fc6a807f1282fb72a64cc4f11f78a7c439cebe3)
- support binary_sensor battery entities with deduplication [`033cc50`](https://github.com/TheRealSimon42/dashboard-strategy/commit/033cc502ac15dc9491eb2399c5dc4342a0ac6902)
- add option to hide mobile app batteries from dashboard [`f17a3e3`](https://github.com/TheRealSimon42/dashboard-strategy/commit/f17a3e3aa3ada0f8eaa2d60903a976d349866601)
- show locks in room views with editor toggle ([#61](https://github.com/TheRealSimon42/dashboard-strategy/issues/61)) [`2487706`](https://github.com/TheRealSimon42/dashboard-strategy/commit/248770612a73eecd5c6ae8e4e2307d8e75b4f6df)

### Bugfixes
- improve battery sensor detection and filtering consistency [`7bfed69`](https://github.com/TheRealSimon42/dashboard-strategy/commit/7bfed692af7ea6d3728881ebe2fa39ef106488fa)
- add missing domain extraction in room view strategy [`f2aea16`](https://github.com/TheRealSimon42/dashboard-strategy/commit/f2aea1604134fed6154684b23420fc33181fd4d2)
- summary card entity filtering now matches group card logic [`3fd0e64`](https://github.com/TheRealSimon42/dashboard-strategy/commit/3fd0e645bedca9941e649a84dc68c4710749e9f0)
- exclude door/garage covers from covers summary count [`c55f57c`](https://github.com/TheRealSimon42/dashboard-strategy/commit/c55f57c83d9901dec9f3f629b3d7dd7d24cc8ffa)
- show motion/occupancy badges in room view ([#62](https://github.com/TheRealSimon42/dashboard-strategy/issues/62)) [`a2023c8`](https://github.com/TheRealSimon42/dashboard-strategy/commit/a2023c8e0c5815854578f70bfd9da11c86b9fc77)

### Documentation
- add smart sensor selection info to room view features [`d662483`](https://github.com/TheRealSimon42/dashboard-strategy/commit/d662483ac07433062f22dc6f7211ed82e3bc96ef)
- add room pins feature to README [`d6fe04c`](https://github.com/TheRealSimon42/dashboard-strategy/commit/d6fe04c26d94fbd855f15af37ba7c51580929c6c)


<a name="1.0.2"></a>
## [1.0.2] - 2025-10-31

<a name="1.0.1"></a>
## [1.0.1] - 2025-10-29

<a name="1.0.0"></a>
## [1.0.0] - 2025-10-15

[1.29.0]: https://github.com/Cyberhunter88/dashboard-strategy/compare/v1.28.0...v1.29.0
[1.28.0]: https://github.com/Cyberhunter88/dashboard-strategy/compare/v1.26.1...v1.28.0
[1.3.4-beta.9]: https://github.com/Cyberhunter88/dashboard-strategy/compare/v1.3.3...v1.3.4-beta.9
[1.3.3]: https://github.com/TheRealSimon42/dashboard-strategy/compare/v1.3.2...v1.3.3
[1.3.2]: https://github.com/TheRealSimon42/dashboard-strategy/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/TheRealSimon42/dashboard-strategy/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/TheRealSimon42/dashboard-strategy/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/TheRealSimon42/dashboard-strategy/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/TheRealSimon42/dashboard-strategy/compare/v1.0.2...v1.1.0
[1.0.2]: https://github.com/TheRealSimon42/dashboard-strategy/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/TheRealSimon42/dashboard-strategy/compare/v1.0.0...v1.0.1
[0.1]: https://github.com/TheRealSimon42/dashboard-strategy/releases/tag/0.1
