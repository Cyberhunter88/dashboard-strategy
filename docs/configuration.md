# Konfigurationsreferenz

[Installation und Schnellstart](../README.MD) · [Fehlerdiagnose](troubleshooting.md)

### Erweiterte Funktionen

#### Eigene Karten
Beliebige Lovelace-Karten via YAML zur Übersicht hinzufügen. Die Karten erscheinen standardmäßig in einer eigenen Section. Überschrift und Icon der Section sind frei wählbar. Jede Karte kann außerdem gezielt in bestehende Übersichtbereiche platziert werden, z.B. Übersicht, Bereiche, Wetter oder Energie.

**Tipp:** Erstelle die Karte zuerst in einem normalen Dashboard, kopiere den YAML-Code und füge ihn im Editor ein.

Eingefügt werden kann eine Karte, eine Liste von Karten, ein ganzer Abschnitt oder eine ganze Ansicht; die Strategy setzt den Inhalt passend ein. Fehler bleiben auf die eigene Karte begrenzt: Ungültiges YAML wird nicht gespeichert, leere Einträge werden übergangen, und eine nicht installierte Karte zeigt nur an ihrer Stelle einen Hinweis. Lässt sich eine Seite gar nicht aufbauen, erscheint dort eine Meldung, und der Rest des Dashboards läuft weiter.

```yaml
# Beispiel: Markdown-Karte
type: markdown
content: "Willkommen zuhause!"
```

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/Eigene-Karten-hinzufugen.webp" alt="Eigene Karten hinzufügen" width="800" />
</p>

#### Eigene Abschnitte

Eigene Abschnitte sind vollständige Sections mit eigener Überschrift, eigenem Icon und beliebigen Karten. Sie eignen sich, wenn mehrere Custom Cards getrennt von der Standard-Section gruppiert werden sollen.

#### Eigene Karten in Raum-Views

Pro Bereich können zusätzliche Karten direkt in der Raum-View ergänzt werden. Unterstützt werden freies YAML, geführte Entity-Kacheln und komplette Sections. Die Platzierung ist pro Karte wählbar: oben vor den automatisch generierten Abschnitten oder unten danach.

#### Eigene Badges

Beliebige Badges via YAML zum Header der Übersicht hinzufügen — sie erscheinen neben den Personen-Chips.

```yaml
# Beispiel: Sonnen-Badge
type: entity
show_name: false
show_state: true
show_icon: true
entity: sun.sun
```

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/Custom-Badges-hinzufugen.webp" alt="Eigene Badges hinzufügen" width="800" />
</p>

#### Custom Views

Eigene Dashboard-Views mit beliebigen Cards erstellen. Jede Custom View benötigt einen Titel, Pfad und Icon. Der YAML-Code definiert den Inhalt der View.

```yaml
# Beispiel: View mit Sections-Layout
type: sections
sections:
  - type: grid
    cards:
      - type: markdown
        content: "Meine eigene View"
```

#### Automatische Bereichs-View durch YAML ersetzen

Im einfachen Editor einen Bereich wie **Garten** aufklappen und unter **Eigene Bereichsansicht** die vollständige View aus einem anderen Dashboard einfügen. Die Strategy übernimmt weiterhin Name, Pfad und Icon des HA-Bereichs; `title`, `path` und `icon` aus dem kopierten YAML werden ignoriert.

```yaml
type: sections
max_columns: 3
sections:
  - type: grid
    cards:
      - type: heading
        heading: Garten
        icon: mdi:flower
      - type: tile
        entity: light.garten
      - type: tile
        entity: switch.garten_bewaesserung
```

Leeres oder ungültiges YAML verwendet weiterhin die automatisch erzeugte Bereichsansicht.

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/Custom-View-hinzufugen.webp" alt="Custom View hinzufügen" width="800" />
</p>

Alternativ kann der Editor eine View eines anderen, speicherbasierten Dashboards referenzieren. Die Quell-View wird bei jedem Generieren live über Home Assistants `lovelace/config`-API geladen; Änderungen an der Quelle werden dadurch ohne Kopieren übernommen. Strategy-Dashboards sind ausgeschlossen. Fehlt später das Dashboard oder die View, bleibt das Dashboard nutzbar und zeigt in der betroffenen View eine Fehlerkarte. Die Sichtbarkeit der Referenz richtet sich nach diesem Dashboard, nicht nach dem Quell-Dashboard.

### Entity-Filterung

Entitäten können auf mehreren Ebenen gefiltert werden:

| Methode | Ebene | Beschreibung |
|---------|-------|-------------|
| Nicht sichtbar schalten | Global | Entität wird aus allen auto-generierten Strategies ausgeblendet |
| Label `no_dboard` | Global | Entität wird aus dieser Dashboard Strategy ausgeblendet |
| `groups_options.hidden` | Pro Bereich | Entität nur in bestimmtem Bereich ausblenden |
| Entity Registry | Automatisch | Hidden/Disabled Entities werden ignoriert |
| Entity Category | Automatisch | Config/Diagnostic Entities werden ignoriert |

### Flüssige Live-Streams (WebRTC, z. B. cctv-viewer)

Der native Renderer zeigt bei Schnappschuss-Kameras (HA-Entities ohne Stream-Unterstützung) nur Einzelbilder und ruckelt daher, besonders bei 4K. Für flüssige Wiedergabe `custom:webrtc-camera` installieren und pro Kamera eine Stream-Adresse hinterlegen. Beispiel mit der RTSP-Freigabe des [cctv-viewers](https://github.com/Cyberhunter88/cctv-viewer):

```yaml
strategy:
  type: custom:dashboard-strategy
  camera_renderer: webrtc
  camera_webrtc_streams:
    camera.garten:
      url: rtsp://<benutzer>:<passwort>@<viewer-host>:8554/live/<kamera-id>/wide/fast
      hd_url: rtsp://<benutzer>:<passwort>@<viewer-host>:8554/live/<kamera-id>/wide/high
```

`url` ist der leichte Stream im Raster. Mit `hd_url` (z. B. der 4K-Hauptstream) erscheint unter der Karte eine Kachel „… HD“, die den schweren Stream erst auf Tipp in einem Popup startet, sodass höchstens ein 4K-Stream gleichzeitig decodiert wird. Das Popup benötigt die Integration [browser_mod](https://github.com/thomasloven/hass-browser_mod); ohne sie entfällt die Kachel.

- Das Profil `wide/fast` ist der H.264-Nebenstream ohne Transcodierung und läuft in allen Browsern flüssig. `wide/high` (4K) ist oft H.265 und nur in manchen Browsern abspielbar.
- Zugangsdaten gehören nur in die eigene Home-Assistant-Konfiguration, nicht in öffentliche Repositories.
- In der Kamera selbst ein Keyframe-Intervall von etwa einer Sekunde einstellen, das verkürzt Startzeit und Wiederverbinden.

### go2rtc-Streams direkt einem Raum zuordnen

Streams aus dem go2rtc-Add-on brauchen keine Kamera-Entität. Mit `areas_options.<bereich>.camera_streams` erscheinen sie im Kamerablock des Raums als `custom:webrtc-camera`-Karte, unabhängig von `camera_renderer`. Die Karte holt das Bild direkt über go2rtc (WebRTC mit MSE-Fallback, kein HLS) und startet erst, wenn sie sichtbar ist:

```yaml
strategy:
  type: custom:dashboard-strategy
  areas_options:
    kinderzimmer:
      camera_streams:
        - kinderzimmer            # Stream-Name aus go2rtc.yaml
    garten:
      camera_streams:
        - url: garten_sub
          name: Garten
          hd_url: garten_main     # optional, Popup per browser_mod
```

Ein Eintrag ist entweder der Stream-Name (oder eine URL) oder ein Objekt mit `url`, optional `name`, `hd_url` und den Optionen der WebRTC-Karte (`mode`, `muted`, `intersection`, `background`, `server`, ...). Im Editor gibt es pro Raum das Feld „go2rtc-Kamerastreams“ mit einem Eintrag pro Zeile (`stream` oder `stream | Name`); Optionen, die nur per YAML gesetzt wurden, bleiben dabei erhalten. `show_cameras_in_rooms: false` blendet auch diese Streams aus. Die Security- und CCTV-Ansichten zeigen weiterhin nur Kamera-Entitäten.

### Mitgeliefertes Theme

Das optionale Theme `Dashboard Strategy Soft` liegt in [`themes/dashboard-strategy.yaml`](../themes/dashboard-strategy.yaml): neutrale Grautöne, feine Rahmen und runde Symbole, mit hellem und dunklem Modus. Farbe zeigt nur, was gerade aktiv ist.

Der Marketplace (HACS) lädt nur die Dashboard-Dateien, deshalb wird das Theme einmalig von Hand eingerichtet:

1. Die Datei nach `<config>/themes/` kopieren.
2. In der `configuration.yaml` sicherstellen (nach einer Änderung Home Assistant neu starten):

   ```yaml
   frontend:
     themes: !include_dir_merge_named themes
   ```

3. Die Aktion `frontend.reload_themes` ausführen.
4. Das Theme im Dashboard-Editor unter „Allgemein“ → „Design“ oder per `theme: Dashboard Strategy Soft` wählen. Kopfzeile und Seitenleiste ändern sich nur, wenn das Theme zusätzlich im Benutzerprofil gewählt ist.

### Alle Optionen (Referenz)

Die Tabelle beschreibt die öffentliche YAML-Konfiguration. Veraltete, nicht mehr ausgewertete Layoutfelder sowie der intern vom Karteneditor verwaltete `inline_editor`-Block sind bewusst nicht als einstellbare Optionen aufgeführt.

<details>
<summary>Vollständige Konfigurationsreferenz aufklappen</summary>

| Option | Typ | Standard | Beschreibung |
|--------|-----|----------|-------------|
| `theme` | string | HA-Standard | Theme für alle automatisch generierten Views |
| `background` | object | — | Hintergrund für alle Views im nativen HA-View-Schema (`image`, `opacity`, `attachment`, `size`, `alignment`, `repeat`); Custom Views können ihn überschreiben |
| `show_house_status` | boolean | `false` | Haus-Status-Block: Karte mit Begrüßung, Uhrzeit, Datum, Wetter, Personen und Leistung (`power_badge_entity`), darunter Alarmanlage (`alarm_entity`), Schlösser und die Zusammenfassungen. Der Hintergrund folgt dem Sonnenstand. Offene Fenster und eingeschaltete Lichter erscheinen nur in der Karte, wenn keine Zusammenfassungs-Kachel sie abdeckt. Ersetzt Uhr, Datum, Alarm- und Zusammenfassungs-Block sowie Personen- und Leistungs-Badges; eigenes YAML für den Uhr-Block hat Vorrang |
| `show_house_status_weather` | boolean | `true` | Wetter in der Haus-Status-Karte, unabhängig vom Abschnitt „Wetter“ (`show_weather`) |
| `show_sun_tiles` | boolean | Auto | Kacheln für Sonnenauf- und -untergang. Ohne Angabe erscheinen sie unter dem kompakten Wetter des Haus-Status; `true` zeigt sie immer, auch bei `show_weather: false` |
| `show_alarm_tile` | boolean | `true` | Kachel der Alarmanlage im Haus-Status |
| `show_lock_tiles` | boolean | `true` | Kacheln der Türschlösser im Haus-Status |
| `status_tile_entities` | string[] | `[]` | Weitere Entitäten als Kacheln im Haus-Status |
| `status_tile_order` | string[] | – | Reihenfolge der Kacheln: `alarm`, `locks`, `security`, `lights`, `covers`, `batteries`, `climate`, `windows`, `maintenance` oder eine Entität aus `status_tile_entities`. Gilt auch für den Zusammenfassungs-Block |
| `show_clock_card` | boolean | `true` | Uhr auf der Übersicht |
| `show_person_badges` | boolean | `true` | Automatische Personen-Badges im Header der Übersicht anzeigen |
| `person_badge_layout` | `"minimal"` \| `"with_state"` \| `"with_state_and_time"` | `"with_state"` | Layout der automatischen Personen-Badges |
| `alarm_entity` | string | — | Alarm-Panel Entity neben der Uhr |
| `house_mode_entity` | string | — | Vorhandenen `input_select`-/`select`-Helfer als Hausmodus anzeigen |
| `weather_entity` | string | Auto | Wetter-Entity für Wetterkarten |
| `show_search_card` | boolean | `false` | Such-Karte anzeigen (benötigt `custom:search-card` und `card-tools`) |
| `show_unavailable_alert_badge` | boolean | `false` | Live-Badge mit der Anzahl nicht verfügbarer Geräte im Header; öffnet die Wartungsansicht, sofern aktiv |
| `show_now_playing_badge` | boolean | `false` | Badge mit dem Titel des ersten gerade spielenden Media-Players im Header |
| `show_sun_badge` | boolean | `false` | Badge mit der Uhrzeit des nächsten Sonnenuntergangs, nachts des nächsten Sonnenaufgangs |
| `show_updates_badge` | boolean | `false` | Live-Badge mit der Anzahl ausstehender Updates; öffnet die Wartungsansicht, sofern aktiv, sonst Einstellungen → Updates |
| `show_light_summary` | boolean | `true` | Lichter-Zusammenfassung |
| `show_light_view` | boolean | `false` | Lichter-Unterseite auch ohne Zusammenfassung erzeugen |
| `show_covers_summary` | boolean | `true` | Rollo-Zusammenfassung |
| `show_covers_view` | boolean | `false` | Rollo-Unterseite auch ohne Zusammenfassung erzeugen |
| `show_security_summary` | boolean | `true` | Sicherheits-Zusammenfassung |
| `show_security_view` | boolean | `false` | Sicherheits-Unterseite auch ohne Zusammenfassung erzeugen |
| `show_climate_summary` | boolean | `false` | Klima-Zusammenfassung |
| `show_climate_view` | boolean | `false` | Klima-Unterseite auch ohne Zusammenfassung erzeugen |
| `show_climate_air_quality` | boolean | `false` | Abschnitt in der Klima-Ansicht mit Luftfeuchte- und CO₂-Sensoren, solange sie über den Schwellwerten liegen; blendet sich live aus |
| `climate_humidity_threshold` | number | `65` | Schwellwert der relativen Luftfeuchte in % |
| `climate_co2_threshold` | number | `1200` | Schwellwert für CO₂ in ppm |
| `show_windows_summary` | boolean | `false` | Eigene Kachel für offene Fenster. Erscheint nur ohne die Sicherheits-Kachel (`show_security_summary: false`), denn diese nennt offene Fenster bereits |
| `show_maintenance_tile` | boolean | `false` | Kachel in den Zusammenfassungen mit der Live-Anzahl aus ausstehenden Updates, nicht verfügbaren Geräten und kritischen Batterien; öffnet die Wartungsansicht |
| `show_energy_view` | boolean | `false` | Energie-Unterseite (`/energy`) mit den größten aktuellen Verbrauchern und den Energiesensoren je Raum |
| `show_battery_summary` | boolean | `true` | Batterie-Zusammenfassung |
| `show_battery_view` | boolean | `false` | Batterie-Unterseite auch ohne Batterie-Zusammenfassung erzeugen |
| `summaries_columns` | 2 \| 4 | `2` | Spalten-Layout der Zusammenfassungen |
| `compact_overview_summaries` | boolean | `false` | Zusammenfassungskarten im Standard-Startlayout zusätzlich verschlanken; eigene Layouts behalten ihre Größe |
| `hide_mobile_app_batteries` | boolean | `false` | Mobile-App-Batterien ausblenden |
| `hide_battery_notes_entities` | boolean | `false` | Battery-Notes-Helfer in Batterie-Ansicht und -Zusammenfassung ausblenden |
| `battery_critical_threshold` | number | `20` | Schwellwert für kritische Batterien (%) |
| `battery_low_threshold` | number | `50` | Schwellwert für niedrige Batterien (%) |
| `show_area_in_battery_view` | boolean | `false` | Bereichsnamen in Batterie-Kacheln vor dem Entitätsnamen anzeigen |
| `group_batteries_by_areas` | boolean | `false` | Batterien innerhalb jeder Statusgruppe nach Bereichen gliedern |
| `unavailable_batteries_bucket` | `'critical' \| 'good'` | `'good'` | Nicht auswertbare Batterien als kritisch oder gut einsortieren |
| `show_weather` | boolean | `true` | Abschnitt „Wetter“. Das Wetter in der Haus-Status-Karte steuert `show_house_status_weather` |
| `weather_sensors` | object[] | `[]` | Zusätzliche Sensorzeile über der Wetter-Section (`entity`, optional `icon`, `unit`, `round`) |
| `show_energy` | boolean | `true` | Energie-Dashboard |
| `show_energy_distribution_card` | boolean | `true` | Energieverteilungs-Karte in der Energy-Section |
| `energy_link_dashboard` | boolean | `true` | Energie-Karte mit dem HA-Energie-Dashboard verlinken |
| `power_badge_entity` | string | — | Zusätzliche Entity als Power-Badge im Header |
| `hide_unavailable_entities` | boolean | `false` | Nicht verfügbare Entitäten aus generierten Views ausblenden; bei Buttons, Szenen, Ereignissen und Sirenen gilt nur `unavailable` als offline, `unknown` bleibt dort der Normalzustand |
| `dense_section_placement` | boolean | `false` | Generierte Sections-Views dicht platzieren, um Raster-Lücken aufzufüllen |
| `hidden_section_headings` | string[] | `[]` | Erzeugte Überschriften der Übersichtsabschnitte ausblenden (z. B. `summaries`, `favorites`, `quick_actions`, `media`, `activity`) |
| `favorite_entities` | string[] | `[]` | Favoriten-Entitäten auf der Übersicht |
| `light_favorite_entities` | string[] | `[]` | Eigener Schnellzugriffsabschnitt für ausgewählte Lichter |
| `favorites_show_state` | boolean | `false` | Status auf Favoriten-Kacheln anzeigen |
| `favorites_hide_last_changed` | boolean | `false` | `last_changed` auf Favoriten-Kacheln ausblenden |
| `overview_max_columns` | 1 \| 2 \| 3 \| 4 | `3` | Maximale Spaltenzahl der Startseite |
| `overview_area_card_columns` | 4 \| 6 \| `"full"` | `"full"` | Breite generierter Bereichskarten |
| `weather_start_weather_mode` | `"full"` \| `"compact_hourly"` | `"compact_hourly"` bei Standardlayout oder Haus-Status, sonst `"full"` | Vollständiges Wetter oder kompakte 6-Stunden-Tile; mit Haus-Status 24 Stunden Temperatur und Niederschlag plus Sonnenauf- und -untergang |
| `weather_start_date_card` | `"date"` \| `"button-card"` \| `"markdown"` | `"date"` | Native Datumskarte ab Home Assistant 2026.12; ältere Versionen verwenden bei `"date"` weiterhin `custom:button-card` |
| `show_plants_section` | boolean | `false` | Pflanzen-Section auf der Übersicht |
| `show_agenda_section` | boolean | `false` | Agenda-Section auf der Übersicht |
| `agenda_calendar_entities` | string[] | Auto | Kalender-Entitäten für die Agenda-Section |
| `show_todos_section` | boolean | `false` | Todo-Section auf der Übersicht |
| `todos_entities` | string[] | Auto | Todo-Entitäten für die Todo-Section |
| `hide_completed_todos` | boolean | `false` | Erledigte Einträge in automatisch erzeugten To-do-Karten ausblenden |
| `show_persons_section` | boolean | `false` | Personen-Section auf der Übersicht; der Handy-Akku erscheint nur unter `battery_critical_threshold` |
| `show_vacuums_section` | boolean | `false` | Staubsauger-Section auf der Übersicht |
| `show_maintenance_section` | boolean | `false` | Ausstehende Updates als Section auf der Übersicht; blendet sich live aus, wenn alles aktuell ist |
| `show_media_section` | boolean | `false` | Media-Section mit allen aktiven Playern (Wiedergabe, Pause, Pufferung); blendet sich live aus, wenn nichts läuft |
| `show_timers_section` | boolean | `false` | Timer-Section mit allen laufenden oder pausierten `timer.*`-Entitäten; blendet sich live aus, wenn kein Timer läuft |
| `show_activity_section` | boolean | `false` | Aktivitäts-Section mit den letzten Bewegungs-, Tür-, Fenster- und Schloss-Ereignissen (benötigt die Logbuch-Integration; Label `no_seclog` schließt Entitäten aus) |
| `show_alerts_section` | boolean | `false` | „Jetzt wichtig“ ganz oben auf der Startseite: Rauch, Gas, Wasser, Unwetterwarnungen, offene Fenster bei Regen, Müll-Erinnerung (am Vortag ab 16 Uhr, am Abholtag bis 12 Uhr) und Haushaltsgeräte. Ohne Meldung ist der Block unsichtbar |
| `alerts_hidden` | string[] | `[]` | Arten, die „Jetzt wichtig“ nicht meldet: `danger`, `weather`, `rain_windows`, `waste`, `appliances` |
| `appliance_entities` | string[] | Auto | Statussensoren der Haushaltsgeräte; ohne Angabe alle Sensoren, die einen laufenden und einen fertigen Zustand kennen |
| `show_waste_section` | boolean | `false` | Verschiebbare Section mit den nächsten Müllabholungen |
| `waste_entities` | string[] | Auto | Müll-Sensoren; ohne Angabe die Sensoren der Integration [Waste Calendar](https://github.com/Cyberhunter88/waste-calendar) |
| `quick_action_entities` | string[] | `[]` | Schnellaktionen: Szenen, Skripte, Taster und Automationen laufen per Tipp, alle anderen Entitäten werden umgeschaltet |
| `show_maintenance_view` | boolean | Auto | Eigene Wartungsansicht bei verwertbaren Wartungsdaten anzeigen; `false` deaktiviert sie |
| `show_maintenance_activity` | boolean | `true` | 24-Stunden-Aktivitätsverlauf in der Wartungsansicht |
| `section_visibility` | object | `{}` | Sichtbarkeit einzelner Übersichts-Sections an Entity-Zustände binden |
| `view_visible_users` | object | `{}` | Sichtbare Benutzer pro View-Pfad; leeres Array blendet die View für alle aus |
| `section_visible_users` | object | `{}` | Sichtbare Benutzer pro Übersichtsabschnitt; leeres Array blendet den Abschnitt für alle aus |
| `room_visibility` | object | `{}` | Raum-View und Navigation an einen Entity-Zustand binden |
| `weather_start_order` | string[] | Hausmodus, Alarm, Status, Favoriten, Räume, Uhr/Datum, Wetter und weitere Bereiche | Reihenfolge der Blöcke in der Wetter-Startseite; eigene Reihenfolgen bleiben maßgeblich |
| `weather_start_layout_items` | object[] | `[]` | Freie Layout-Elemente für die Wetter-Startseite; `title` ersetzt bei `weather_current`, `weather_hourly`, `weather_daily`, `weather_details` und `alarm` die eingebaute Überschrift |
| `weather_start_blocks_config` | object | `{}` | YAML-Overrides für Wetter-Startseiten-Blöcke |
| `group_by_floors` | boolean | `false` | Bereiche nach Etagen gliedern |
| `area_display_type` | `"compact"` \| `"picture"` | `"compact"` | Standarddarstellung der Bereichskarten; Bildmodus fällt ohne Bereichsfoto auf kompakt zurück |
| `show_partially_open_covers` | boolean | `false` | Teiloffene Rollos separat anzeigen |
| `highlight_lit_areas` | boolean | `false` | Bereichskarten leuchten golden, solange im Raum ein Licht an ist |
| `show_alerts_on_areas` | boolean | `false` | Alert-Icons auf Bereichskarten |
| `group_security_by_areas` | boolean | `false` | Sicherheitsansicht nach Bereichen und Etagen gliedern |
| `hide_hidden_areas_in_security` | boolean | `false` | Auf der Übersicht ausgeblendete Bereiche auch aus Security/CCTV filtern |
| `show_security_activity` | boolean | `false` | Native 24-Stunden-Logbuchkarte in der Sicherheitsansicht |
| `security_activity_position` | `"start"` \| `"end"` | `"start"` | Position des Sicherheitsverlaufs im Kategorienmodus |
| `security_extra_entities` | string[] | `[]` | Zusätzliche sichtbare Entitäten in der Sicherheitsansicht |
| `show_switches_on_areas` | boolean | `false` | Switch-Steuerung auf Bereichskarten anzeigen |
| `show_locks_in_rooms` | boolean | `false` | Schlösser in Raum-Views |
| `show_cover_controls_in_rooms` | boolean | `false` | Sichere Sammelsteuerung für Rollos und Vorhänge in Raum-Views |
| `show_automations_in_rooms` | boolean | `false` | Automationen in Raum-Views |
| `show_scripts_in_rooms` | boolean | `false` | Skripte in Raum-Views |
| `show_vacuums_section_in_rooms` | boolean | `false` | Staubsauger und Rasenmäher in einem eigenen Raum-Abschnitt anzeigen |
| `show_switches_section_in_rooms` | boolean | `false` | Schalter und smarte Steckdosen in einem eigenen Raum-Abschnitt anzeigen |
| `show_helpers_section_in_rooms` | boolean | `false` | Dem Raum zugeordnete Helfer (`input_*`, `timer`, `counter`) und bedienbare `select`-, `number`-, `button`-, `siren`- und `remote`-Entitäten im Raum-Abschnitt „Helfer & Steuerung“ anzeigen |
| `show_sensors_section_in_rooms` | boolean | `false` | Bewegungs-, Präsenz-, Wasser-, Rauch-, Gas- und ähnliche Binärsensoren im Raum-Abschnitt „Melder & Sensoren“ als Kacheln mit letzter Änderung anzeigen; Tür- und Fensterkontakte bleiben bei ihren Badges |
| `camera_live_toggle` | boolean | `false` | Kamera-Wrapper mit Start/Stopp-Schalter statt nativer HA-Kamerakarten verwenden |
| `show_cameras_in_rooms` | boolean | `true` | Kameras in Raum-Views ausblenden, ohne Security/CCTV zu beeinflussen |
| `camera_renderer` | `"native"` \| `"webrtc"` | `"native"` | Renderer für Kameras in Raum-Views; `webrtc` benötigt `custom:webrtc-camera` |
| `camera_webrtc_streams` | object | `{}` | WebRTC-URL oder Kartenoptionen pro Kamera-Entity-ID; nur bei `camera_renderer: webrtc`. Standardmäßig setzt die Karte `mode: webrtc,mse`, `media: video`, `muted: true`, `intersection: 0.5` und `background: false` (Stream läuft nur bei sichtbarer Karte); jede dieser Optionen lässt sich pro Kamera überschreiben. Die CCTV-Ansicht ignoriert `camera_renderer`, `camera_live_toggle` und `camera_webrtc_streams` bewusst (Ladezeit) |
| `show_cctv_view` | boolean | `false` | Experimentelle CCTV-Ansicht nach Bereichen |
| `cctv_show_activity` | boolean | `false` | Nativer 12-Stunden-Aktivitätsverlauf in der CCTV-Ansicht; bei älteren Konfigurationen ohne `show_camera_events` bleiben zusätzlich LLM-Vision-Timelines aktiv |
| `show_camera_events` | boolean | Übernimmt bei fehlendem Wert `cctv_show_activity` | LLM-Vision-Timelines unabhängig vom nativen Verlauf aktivieren oder ausdrücklich deaktivieren |
| `show_cameras_in_security` | boolean | `false` | Kameras zusätzlich in der Sicherheitsansicht anzeigen |
| `hidden_cameras` | string[] | `[]` | Kameras aus CCTV- und Sicherheitsansicht ausblenden; Raumansichten bleiben unberührt |
| `pollen_entities` | string[] | `[]` | Pollen-Sensoren im Wetterabschnitt |
| `show_energy_in_rooms` | boolean | `true` | Energie-Block mit Leistungs-, Energie-, Wasser- und Gas-Sensoren in Raum-Views |
| `show_ups_in_rooms` | boolean | `true` | UPS/USV-Gruppen in Raum-Views anzeigen |
| `hide_grouped_climate_members` | boolean | `true` | Thermostate ausblenden, die Better Thermostat oder eine Klimagruppe bereits steuert; die steuernde Entität bleibt sichtbar |
| `show_window_contacts_in_rooms` | boolean | `false` | Fensterkontakte als Badges in Raum-Views |
| `show_door_contacts_in_rooms` | boolean | `false` | Türkontakte als Badges in Raum-Views |
| `show_garage_door_contacts_in_rooms` | boolean | `false` | Garagentorkontakte (`binary_sensor`, `device_class: garage_door`) als Badges in Raum-Views |
| `show_climate_activity` | boolean | `true` | Thermostat-Kacheln leuchten orange, solange `hvac_action` Heizen meldet, und blau beim Kühlen; in Bereitschaft ist das Symbol grau. Gilt für Räume, Klima-View und Favoriten. Geräte ohne `hvac_action` behalten die native Kachel |
| `extended_tile_controls` | boolean | `false` | Ab HA 2026.11: Farblichter bekommen zusätzlich den Farbton-Regler (`light-color`), Thermostate mit Solltemperatur die Modus-Tasten (`climate-hvac-modes`). Gilt für Lichter-, Klima- und Raum-Views; die Bedienelemente stehen unter der Kachel |
| `use_default_area_sort` | boolean | `false` | HA-Sortierung für Bereiche verwenden |
| `areas_display.hidden` | string[] | `[]` | Ausgeblendete Bereiche |
| `areas_display.order` | string[] | `[]` | Reihenfolge der Bereiche |
| `areas_display.nav_items` | string[] | `[]` | Einzelne Bereiche unabhängig von `show_room_views` in der Navigation anzeigen |
| `areas_options` | object | `{}` | Entity-Filterung pro Bereich |
| `areas_options.*.display_type` | `"compact"` \| `"picture"` | globaler Wert | Darstellung einer einzelnen Bereichskarte überschreiben |
| `areas_options.*.stacks_order` | string[] | Standard-Reihenfolge | Reihenfolge der Abschnitte in einer Raum-View; im Editor per Drag & Drop oder mit den Auf-/Ab-Schaltflächen bedienbar |
| `areas_options.*.groups_options.<gruppe>.order` | string[] | - | Feste Reihenfolge der Entitäten einer Raumgruppe (z. B. `lights`); bei Lichtern hat sie Vorrang vor `lights_sort_by` |
| `areas_options.*.camera_streams` | (string \| object)[] | `[]` | go2rtc-/WebRTC-Streams ohne Kamera-Entität im Kamerablock des Raums; braucht `custom:webrtc-camera` |
| `areas_options.*.custom_cards` | object[] | `[]` | Eigene Karten, Kacheln oder Sections pro Raum |
| `areas_options.*.view_override` | object | - | Vollständige YAML-View, die die automatisch erzeugte Bereichsansicht ersetzt |
| `room_pin_entities` | string[] | `[]` | Raum-Pin Entitäten |
| `room_pins_show_state` | boolean | `false` | Status auf Raum-Pin-Kacheln anzeigen |
| `room_pins_hide_last_changed` | boolean | `false` | `last_changed` auf Raum-Pin-Kacheln ausblenden |
| `show_summary_views` | boolean | `false` | Summary-Views in Navigation |
| `show_room_views` | boolean | `false` | Raum-Views in Navigation |
| `group_lights_by_floors` | boolean | `false` | Lichter nach Etagen gruppieren |
| `group_lights_by_areas` | boolean | `false` | Lichter nach Bereichen gruppieren |
| `group_covers_by_floors` | boolean | `false` | Hauptgruppe der Rollos in der Rollos-Ansicht nach Etagen gruppieren |
| `group_covers_by_areas` | boolean | `false` | Rollos, Markisen und Fenster nach Bereichen gruppieren |
| `nested_light_groups` | boolean | `false` | Lichtgruppen als aufklappbare Container mit Mitgliedern anzeigen |
| `lights_sort_by` | `"last_changed"` \| `"name"` | `"last_changed"` | Lichter nach letzter Änderung oder alphabetisch nach Anzeigename sortieren |
| `custom_cards` | object[] | `[]` | Eigene Karten via YAML |
| `custom_cards_heading` | string | `"Eigene Karten"` | Überschrift der Custom Cards Section |
| `custom_cards_icon` | string | `"mdi:cards"` | Icon der Custom Cards Section |
| `custom_cards[].target_section` | string | `"custom_cards"` | Ziel-Section für eine eigene Karte |
| `custom_sections` | object[] | `[]` | Eigene vollständige Sections mit Karten |
| `custom_badges` | object[] | `[]` | Eigene Badges im Header via YAML |
| `custom_views` | object[] | `[]` | Eigene Views via YAML oder als Live-Referenz auf eine View eines anderen Dashboards (`ref_dashboard` + `ref_view`); mit `after_view` hinter einem generierten View-Pfad einsortierbar |
| `show_camera_view` | boolean | — | Kompatibilitätsalias für `show_cctv_view`; der fork-native Wert hat Vorrang |
| `show_maintenance_summary` | boolean | — | Kompatibilitätsalias für `show_maintenance_view`; der fork-native Wert hat Vorrang |

</details>

