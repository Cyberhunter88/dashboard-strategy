# Dashboard Strategy

<!-- ha-marketplace:exclude-start -->
[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge)](https://github.com/hacs/integration)
[![GitHub Release](https://img.shields.io/github/v/release/Cyberhunter88/dashboard-strategy?style=for-the-badge&color=green)](https://github.com/Cyberhunter88/dashboard-strategy/releases)
[![GitHub Stars](https://img.shields.io/github/stars/Cyberhunter88/dashboard-strategy?style=for-the-badge&color=yellow)](https://github.com/Cyberhunter88/dashboard-strategy/stargazers)
![AI-Assisted](https://img.shields.io/badge/AI--Assisted-blue?style=for-the-badge)
[![License](https://img.shields.io/badge/License-CC_BY--NC--SA_4.0-lightgrey?style=for-the-badge)](LICENSE)

<!-- ha-marketplace:exclude-end -->

Eine modulare und hochkonfigurierbare Dashboard-Strategy für Home Assistant, die automatisch Views basierend auf Bereichen, Entitäten und deren Zuständen generiert.

<!-- ha-marketplace:exclude-start -->
Aktueller Entwicklungsstand: **1.45.0**

Die Versionsquelle und der automatisierte Release-Ablauf sind in [RELEASE.md](RELEASE.md) dokumentiert.
<!-- ha-marketplace:exclude-end -->


---


## Features

- **Grafischer Konfigurator** — Keine YAML-Kenntnisse erforderlich, Drag & Drop für Bereiche
- **Automatische Raum-Erkennung** — Nutzt Home Assistant Areas, Devices & Floors
- **Spezialisierte Views** — Lichter, Rollos, Sicherheit, Batterien, Klima — jeweils mit Status-Gruppierung
- **Zusammenfassungskarten** — Einzeln ein-/ausschaltbar für Lichter, Rollos, Sicherheit, Batterien, Klima und offene Fenster
- **Neue Übersichtsabschnitte** — Schnellaktionen (Szenen, Skripte, Taster), aktive Media-Player und letzte Aktivität, alle opt-in
- **Energie-Ansicht** — Größte aktuelle Verbraucher und Energiesensoren je Raum (`show_energy_view`)
- **Klima-Warnungen** — Luftfeuchte und CO₂ mit einstellbaren Schwellwerten, live ein- und ausgeblendet (`show_climate_air_quality`)
- **Schlanke Startseite** — Zusammenfassungen im Standardlayout optional noch kompakter; erledigte To-dos in erzeugten Karten ausblendbar
- **Etagen-Gruppierung** — Bereiche, Lichter und Rollos optional nach Etagen gliedern
- **Bereichs-Gruppierung** — Lichter, Rollos und Batterien nach Bereichen; Lichter/Rollos optional als Etage → Bereich → Entitäten
- **Favoriten** — Beliebige Entitäten als Kacheln auf der Übersicht anpinnen
- **Alarm-Panel** — Optionale Alarmanlage neben der Uhr
- **Hausmodus** — Vorhandenen `input_select`-/`select`-Helfer als native Auswahlkachel steuern
- **Granulare Filterung** — Per Label (`no_dboard`), pro Bereich, pro Domain, pro Entity
- **Wetter-Startseite** — Alternative Startseite mit großem Uhr-/Datumsblock, Wetterblöcken, freien Karten, Abschnitten, Bereichen und Etagen in eigener Reihenfolge
- **Teiloffene Rollos** — Optionale dritte Gruppe (Offen / Teiloffen / Geschlossen) mit Live-Übergängen
- **Alert-Icons** — Optionale Alert-Badges auf Bereichskarten (Bewegung, Feuchtigkeit, Rauch, Wärme u.a.)
- **Rauch-, Gas-, Hitze-, CO- & Wassermelder** — In der Sicherheits-Übersicht und in der Zahl der Sicherheits-Zusammenfassung; Rauch- und Gasmelder auch als Badges in Raum-Views
- **UPS/USV-Erkennung** — Automatische USV-Gruppen in Raum-Views mit Gauge und zugehörigen Kacheln
- **Batch-Aktionen** — Heading-Badges für Gruppensteuerung (alle ein/aus, alle öffnen/schließen)
- **Eigenständige Utility-Views** — Licht, Rollos, Security, Batterien und Klima auch ohne Übersichtskachel bereitstellen
- **Dual-Lens-Kameras** — Ein Kamerablock pro Linse, gemeinsame Geräte-/PTZ-Steuerungen nur einmal
- **Automationen & Skripte in Räumen** — Bereichs-zugeordnete Automationen und Skripte in Raum-Views anzeigen
- **Eigene Karten** — Beliebige Karten via YAML auf der Übersicht einbinden
- **Eigene Abschnitte** — Mehrere eigene Sections mit Überschrift, Icon und beliebigen Karten
- **Eigene Karten pro Raum** — YAML, geführte Kacheln oder komplette Sections ober- oder unterhalb der automatischen Raum-Abschnitte
- **Eigene Badges** — Beliebige Badges via YAML im Header (neben Personen-Chips)
- **Custom Views** — Eigene Dashboard-Views via YAML oder Live-Referenz auf Views anderer Dashboards
- **Haus-Status** — Optionaler Block mit Begrüßung, Uhrzeit, Wetter, Personen und Stromverbrauch, darunter Alarmanlage, Schlösser und Zusammenfassungen (`show_house_status: true`). Die Kacheln lassen sich im Editor auswählen, sortieren und um eigene Entitäten ergänzen
- **Jetzt wichtig** — Optionale Zeile ganz oben, die nur erscheint, wenn etwas los ist: Rauch, Gas oder Wasser, Unwetterwarnungen (DWD, NINA, Meteoalarm), offene Fenster bei Regen, Müllabholung am nächsten Tag, laufende und fertige Haushaltsgeräte (`show_alerts_section: true`)
- **Müllabfuhr** — Optionaler, verschiebbarer Abschnitt mit den nächsten Abholungen (`show_waste_section: true`)
- **Globales Design** — Theme und natives Hintergrundbild für alle Views; ein optionales modernes Theme liegt bei, siehe [Mitgeliefertes Theme](docs/configuration.md#mitgeliefertes-theme)
- **Reaktive Updates** — Echtzeit-Aktualisierung via LitElement Custom Cards
- **Mehrsprachig** — Deutsch, Englisch, Ungarisch, Polnisch und Russisch, automatische Erkennung aus HA-Einstellungen, Fallback auf Englisch
- **Performance-optimiert** — Code-Split Bundles, Registry-Caching, Tile-Card-Pooling
- **Raum als Abschnitt** — Ab HA 2026.11 lässt sich ein generierter Raum als „Community-Abschnitt“ in jedes manuelle Dashboard einbauen (`custom:dashboard-strategy-room`)
- **Aktuelle HA-Bedienelemente** — Timer-Tasten ab HA 2026.10, pulsierende Alert-Badges für Rauch- und Gasmelder ab HA 2026.11, Solltemperatur direkt auf der Thermostat-Kachel, optional Farbton-Regler und Modus-Tasten (`extended_tile_controls`)

<!-- ha-marketplace:exclude-start -->
## Installation

### Marketplace (Home Assistant 2026.11+) oder HACS (empfohlen)

Ab Home Assistant 2026.11 ist HACS als **Marketplace** in Home Assistant eingebaut; bestehende HACS-Installationen werden automatisch übernommen. Der Button funktioniert für beide und öffnet ab 2026.11 den Marketplace.

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Cyberhunter88&repository=dashboard-strategy&category=plugin)

<details>
<summary>Alternative zum Button</summary>

1. Öffne **Einstellungen → Marketplace** (bis HA 2026.10: HACS) → **Benutzerdefinierte Repositories**
2. Füge das Repository hinzu: `https://github.com/Cyberhunter88/dashboard-strategy` (Typ: Dashboard)
3. Lade die "Dashboard Strategy" herunter; die Dashboard-Ressource wird automatisch eingetragen
4. Lade den Browser neu, um die Installation abzuschließen

Der Marketplace legt die Dateien unter `/local/community/dashboard-strategy/` ab; alte `/hacsfiles/`-Pfade funktionieren weiter. Ab Home Assistant 2026.12 installiert er das ZIP-Paket des Releases mit allen nachgeladenen Dateien, ältere Versionen nutzen die einzelnen Release-Dateien.

</details>

### Manuelle Installation

<details>
<summary>Manuelle Installationsschritte</summary>

1. Lade `dashboard-strategy.zip` vom [neuesten Release](https://github.com/Cyberhunter88/dashboard-strategy/releases/latest) herunter und entpacke **alle** Dateien nach `/config/www/dashboard-strategy/`. Die Dateinamen müssen unverändert bleiben; nachgeladene Chunks liegen neben der Hauptdatei.
2. Füge in `configuration.yaml` hinzu:

```yaml
lovelace:
  mode: storage
  resources:
    - url: /local/dashboard-strategy/dashboard-strategy.js
      type: module
```

3. Lade Home Assistant neu. Bei einem Update kann zusätzlich ein harter Browser-Reload nötig sein.

</details>
<!-- ha-marketplace:exclude-end -->

## Voraussetzungen

Die Strategy generiert das Dashboard automatisch aus deiner Home Assistant Konfiguration. Damit alles korrekt angezeigt wird:

**Bereiche & Etagen einrichten** — Lege in Home Assistant unter **Einstellungen → Bereiche & Zonen** deine Räume an und weise sie optional Etagen zu. Geräte müssen einem Bereich zugeordnet sein, damit sie im Dashboard erscheinen.

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/Etagen-und-Bereiche.webp" alt="Etagen und Bereiche in Home Assistant einrichten" width="800" />
</p>

**Geräte zuweisen** — Weise deine Geräte (Lampen, Sensoren, Rollos etc.) in den HA-Einstellungen einem Bereich zu. Die Strategy erkennt automatisch, welche Entitäten in welchem Raum sind.

**Temperatur & Feuchtigkeit** — Die Bereichskarten auf der Übersicht zeigen Temperatur und Feuchtigkeit nur an, wenn du die Sensoren in den **Home Assistant Bereichseinstellungen** explizit zugewiesen hast (**Einstellungen → Bereiche → Bereich bearbeiten → Temperatur-Sensor / Feuchtigkeits-Sensor**). Diese Einstellung findest du in Home Assistant selbst, nicht im Strategy-Editor. Ein zugewiesener Sensor mit dem Label `no_dboard` (an der Entität oder ihrem Gerät) wird nicht angezeigt – das Label gilt immer und überall. Dann springt automatisch ein anderer sichtbarer Sensor desselben Raums ein: ein Raumthermometer vor dem Sensor eines Heizkörper-Thermostats, dieser vor abgeleiteten Werten wie geglätteten Temperaturen. Räume ohne Zuweisung bekommen weiterhin keine automatische Temperatur. Die Editor-Diagnose zeigt, welcher Raum ersetzt wird oder gar keinen passenden Sensor hat. Eine automatische Erkennung würde bei manchen Setups falsche Sensoren anzeigen (z.B. Drucker-Temperatur im Büro). HA's eigene Home Strategy macht es genauso. In den **Raum-Detail-Views** hingegen werden Sensoren automatisch als Badges erkannt — unerwünschte Badges können über das Label `no_dboard` oder den Strategy-Editor ausgeblendet werden.

**Unerwünschte Entitäten ausblenden** — Nicht jede Entität soll im Dashboard auftauchen. Es gibt drei Wege:

- **Entität nicht sichtbar schalten** (empfohlen) — Setze eine Entität in den HA-Einstellungen auf **"Nicht sichtbar"**. Diese Entitäten werden von allen auto-generierten Strategies ausgeblendet — nicht nur von dieser, sondern auch von HA's eigenen Strategies. Das ist der sauberste Weg, um Entitäten aus automatischen Dashboards zu entfernen.

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/Entitaet-auf-nicht-sichtbar-stellen-via-entity-config.webp" alt="Entität auf nicht sichtbar stellen" width="800" />
</p>

- **Label `no_dboard`** — Erstelle in Home Assistant unter **Einstellungen → Labels** ein Label `no_dboard` und weise es Entitäten oder Geräten zu. Ein Label am Gerät blendet alle Entitäten dieses Geräts aus. Die Entität wird aus dieser Dashboard Strategy global und ausnahmslos ausgeblendet – auch aus Favoriten, Schnellaktionen, Raum-Pins, zusätzlichen Badges, Wetter-Sensoren und den Temperatur-/Feuchtigkeits-Badges der Bereiche. Selbst geschriebene YAML-Karten werden nicht verändert. In anderen (manuellen) Dashboards bleibt die Entität sichtbar. Die Upstream-Schreibweise `no-dboard` wird ebenfalls akzeptiert.

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/no-dboard-label.webp" alt="Label no_dboard in Home Assistant erstellen" width="800" />
</p>

- **Im Strategy-Editor ausblenden** — Über das Konfigurationsmenü der Strategy können einzelne Entitäten pro Bereich und Domain individuell ein- und ausgeblendet werden. Das betrifft nur diese eine Strategy-Ansicht.

Mehr zur Filterung findest du im Abschnitt [Entity-Filterung](docs/configuration.md#entity-filterung).

## Dashboard erstellen

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/simon42-Strategy-Download-DashboardAnlegen-StrategyCodeEinfugen.webp" alt="Dashboard erstellen — Schritt für Schritt" width="800" />
</p>

**Am schnellsten:** **Einstellungen** → **Dashboards** → **Dashboard hinzufügen** → unter den Community-Dashboards **Dashboard Strategy** wählen. Titel und Icon sind vorbelegt, das Dashboard ist sofort einsatzbereit.

Alternativ über den Raw-Konfigurationseditor:

1. **Einstellungen** → **Dashboards** → **Dashboard hinzufügen**
2. **Neues Dashboard von Grund auf**, Name vergeben
3. Dashboard öffnen → **Edit-Modus** (oben rechts)
4. **Drei Punkte** (⋮) → **Raw-Konfigurationseditor**
5. Einfügen:

```yaml
strategy:
  type: custom:dashboard-strategy

```

6. Speichern (oben rechts)

Nun muss der Raw-Editor verlassen werden. Dafür gibt es zwei Wege:

- **Weg A:** Links in der Seitenleiste auf einen anderen Bereich klicken, danach wieder auf das neu angelegte Dashboard wechseln.
- **Weg B:** Im Editor, 1× auf das **X** oben links klicken → erneut auf das **X** oben links klicken → oben rechts auf **Fertig** klicken.
  > **Wichtig:** Dabei nichts an den Views verändern — einfach nur den Editor verlassen. Änderungen an Views würden die Strategy-Kontrolle aufheben.

Anschließend öffnet sich über das **Stift-Icon** oben rechts in dem Strategy-Dashboard der grafische Editor 🎉


## Konfiguration

Hinweise zur Dashboard-Prüfung und Optimierung stehen in der [Fehlerdiagnose](docs/troubleshooting.md).

### Übersicht

Die Hauptseite des Dashboards zeigt eine Übersicht mit folgenden Bereichen:

**Uhr & Alarm** — Die Uhr wird standardmäßig angezeigt. Optional kann eine Alarmanlage daneben eingeblendet werden.

**Personen-Badges** — Die automatisch erzeugten Personen-Badges im Header der Übersicht lassen sich separat ein- oder ausblenden (`show_person_badges`). Das ist nützlich, wenn eigene Header-Badges die Personenanzeige ersetzen sollen.

**Header-Badges & Personen-Layout** — Zusätzlich zu den Personen-Badges können optionale Header-Badges für Stromverbrauch, nicht verfügbare Entitäten, Now Playing, Sonne und Updates eingeblendet werden. Für Personen-Badges lässt sich außerdem wählen, ob nur der Name oder auch Status und relative Zeit gezeigt werden.

**Zusammenfassungen** — Kacheln die den Status aller Lichter, Rollos, Sicherheits-Entitäten, Batterien und Klimageräte zusammenfassen. Jede Zusammenfassung kann einzeln ein- oder ausgeschaltet werden. Das Layout ist als 2-Spalten-Grid (Standard) oder 4-Spalten-Reihe konfigurierbar. Für Rollos kann optional eine **Teiloffen-Gruppe** aktiviert werden, die Rollos mit Position zwischen 1-99% separat anzeigt — inkl. Live-Übergängen während des Fahrens.

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/Klima-Zusammenfassung.webp" alt="Klima-Zusammenfassung aktivieren" width="800" />
</p>

**Batterie-Optionen** — Mobile-App-Batterien und Battery-Notes-Helfer können ausgeblendet werden. Die Schwellwerte für die Statusgruppen (Kritisch / Niedrig / Gut) sind frei einstellbar. Optional kann der Bereichsname in Batterie-Kacheln angezeigt oder jede Statusgruppe nach Bereichen mit abschließendem „Ohne Bereich“-Block gegliedert werden. Bei aktiver Gruppierung entfällt das redundante Bereichspräfix auf den Kacheln. Nicht erreichbare Sensoren lassen sich wahlweise der guten oder kritischen Gruppe zuordnen.

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/Batterie-Schwellwerte-und-MobileAppBatt.webp" alt="Batterie-Schwellwerte und Mobile-App-Batterien" width="800" />
</p>

**Wetter-Startseite** — Die Übersicht verwendet immer das frei anordenbare Wetter-Startlayout. Uhr, Datum, Zusammenfassungen, Favoriten, Alarm, Hausmodus, Suche, Wetter, Energie, Pflanzen, Agenda, Aufgaben, Personen, Staubsauger, Wartung, Bereiche, Etagen und eigene Inhalte lassen sich per Drag & Drop anordnen. Optionale Blöcke erscheinen nur, wenn sie aktiviert sind und passende Daten besitzen; einzelne Blöcke können weiterhin mit eigenem Lovelace-YAML überschrieben werden.

**Info-Karten** — Optionale Wetter- und Energie-Karten auf der Übersicht. Die Wetter-Entität kann automatisch erkannt oder im Editor festgelegt werden. Die Energie-Karte kann optional direkt auf das Home-Assistant-Energie-Dashboard verlinken.

**Erweiterte Wetter-/Energie-Blöcke** — Die Wetter-Startseite bietet aktuelle, stündliche und tägliche Vorhersagen sowie einen optionalen Detailblock für `weather_sensors` und Pollenwerte. In der Energie-Section lässt sich die Verteilungskarte separat steuern (`show_energy_distribution_card`), während ein zusätzliches Power-Badge über `power_badge_entity` konfiguriert werden kann.

**Zusätzliche Startseiten-Blöcke** — Pflanzen, Agenda, Todos, Personen, Staubsauger und Wartung können optional aktiviert und direkt in der Reihenfolge der Wetter-Startseite einsortiert werden.

**Hausmodus** — Über `house_mode_entity` kann ein vorhandener `input_select.*`- oder `select.*`-Helfer als vollbreite native Auswahlkachel unter Uhr und Alarm eingeblendet werden. Die Strategy legt den Helfer und seine Modi nicht selbst an.

**Favoriten** — Beliebige Entitäten, die als Kacheln unter den Zusammenfassungen erscheinen. Im Editor per Dropdown hinzufügen.

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/Favoriten-entity-hinzufugen.webp" alt="Favoriten hinzufügen" width="800" />
</p>

### Bereiche & Räume

**Etagen-Gruppierung** — Bereiche können nach Etagen gegliedert werden. Jede Etage bekommt eine eigene Section mit Überschrift.

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/Bereiche-nach-Etagen-Gliedern.webp" alt="Bereiche nach Etagen gliedern" width="800" />
</p>

**Alert-Icons** — Optional können Alert-Icons auf den Bereichskarten angezeigt werden. Wenn aktiviert, zeigen die Karten ein oranges Icon, sobald ein relevanter Binärsensor im Bereich aktiv ist (z.B. Bewegung, Feuchtigkeit, Rauch, Wärme).

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/Alert-Icons-Area-Card-Aktivieren.webp" alt="Alert-Icons auf Bereichskarten aktivieren" width="800" />
</p>

**Schlösser in Räumen** — Optional können Schlösser (z.B. Nuki) in den Raum-Views angezeigt werden. Unabhängig davon erscheinen sie immer in der Sicherheits-Übersicht.

**Bereichssortierung** — Wahlweise die Reihenfolge aus Home Assistant verwenden oder im Editor per Drag & Drop festlegen.

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/Home-Assistant-Bereichs-Sortierung-verwenden.webp" alt="HA-Bereichssortierung verwenden" width="800" />
</p>

**Bereichs-Verwaltung** — Bereiche ein-/ausblenden, Reihenfolge anpassen, Entitäten pro Bereich und Domain filtern — alles im Editor.

**Raum-Pins** — Spezielle Entitäten die in ihren zugeordneten Räumen ganz oben erscheinen. Ideal für Entitäten die nicht automatisch erkannt werden (z.B. Wetterstationen).

**Raum-Abschnitte sortieren** — Die Reihenfolge der automatischen Raum-Abschnitte (USV, Energie, Kameras, Lichter, Schlösser, Klima, Rollos, Medien, Szenen, Schalter, Helfer & Steuerung, Melder & Sensoren, Sonstiges, Raum-Pins) kann pro Bereich angepasst werden.

**Energie-Block in Räumen** — Die Energie-Sensoren eines Bereichs lassen sich als eigener Raum-Block ein- oder ausblenden (`show_energy_in_rooms`). Standardmäßig bleibt das bisherige Verhalten erhalten.

**UPS/USV** — Unterstützte USV-Geräte werden automatisch in Raum-Views gruppiert. Die Gruppe zeigt eine Batterie-Gauge und zugehörige Kacheln, z.B. NUT-/UPS-Signale. Die Erkennung ist standardmäßig aktiv und kann über `show_ups_in_rooms: false` deaktiviert werden.

**Editor-Suche und Diagnose** — Der Editor ist in die Reiter **Startseite**, **Räume**, **Seiten** und **Allgemein** gegliedert. Das Suchfeld darüber durchsucht alle Optionen (Bezeichnung, Beschreibung, Bereich oder YAML-Schlüssel) und springt direkt zur Einstellung. „Nur Geändertes“ listet, was in der Konfiguration tatsächlich gesetzt ist. Die Diagnose meldet zusätzlich Einträge in Verstecken-Listen, die Home Assistant ohnehin ausblendet (Label `no_dboard`, versteckt, deaktiviert, Kategorie Konfiguration/Diagnose oder von einer Thermostat-Gruppe gesteuert); diese Einträge können entfernt werden. Außerdem warnt sie, wenn ein in den Bereichseinstellungen zugewiesener Temperatur- oder Feuchtigkeitssensor nicht angezeigt werden kann.

**Wetter-Startseite ohne eigenes YAML** — Die Blöcke der Startseite (Uhr, Datum, Alarm, Zusammenfassungen, Wetter, Favoriten) lassen sich im freien Layout mit `stack_with_previous: true` zu einem Abschnitt stapeln. Bei `weather_current`, `weather_hourly`, `weather_daily`, `weather_details` und `alarm` ersetzt `title` die eingebaute Überschrift (im Editor: Feld „Überschrift“ im aufgeklappten Block). Ein Türschloss lässt sich über `favorite_entities` als Kachel ergänzen.

**Thermostat-Gruppen** — Wird ein echtes Thermostat bereits von Better Thermostat oder einer Klimagruppe (Climate Group Helper, Home-Assistant-Gruppe) gesteuert, blendet die Strategy das echte Thermostat aus und zeigt nur die steuernde Entität. So erscheint derselbe Heizkörper nicht doppelt. Ist die steuernde Entität selbst ausgeblendet, bleibt das echte Thermostat sichtbar. Abschalten mit `hide_grouped_climate_members: false`.

**Kameras in Räumen** — Raum-Kameras lassen sich mit `show_cameras_in_rooms` zentral ausblenden (Standard: sichtbar); Security- und CCTV-Ansichten bleiben davon unberührt. Standardmäßig verwendet die Strategy native Home-Assistant-Kamerakarten. Optional aktiviert `camera_live_toggle` einen ressourcenschonenden Start/Stopp-Schalter. Fortgeschrittene YAML-Konfigurationen können mit `camera_renderer: webrtc` stattdessen `custom:webrtc-camera` verwenden; dafür muss die externe WebRTC-Karte separat installiert sein. Streams oder zusätzliche Kartenoptionen lassen sich pro Kamera über `camera_webrtc_streams` hinterlegen; mit `hd_url` startet ein schwerer Stream (z. B. 4K) erst auf Tipp in einem `browser_mod`-Popup, siehe `docs/configuration.md`. Streams aus go2rtc ohne Kamera-Entität lassen sich mit `areas_options.<bereich>.camera_streams` oder im Editor direkt einem Raum zuordnen. Dual-Lens-Geräte erzeugen einen Block pro Linse; gemeinsame Begleitsteuerungen erscheinen nur beim ersten Block des Geräts.

**Rollo-Sammelsteuerung** — Optional zeigt `show_cover_controls_in_rooms` Öffnen-, Stopp- und Schließen-Buttons an Rollo-/Vorhang-Überschriften. Pro Aktion werden nur unterstützte Entitäten angesprochen; Fenster, Türen, Tore und Garagen bleiben ausgeschlossen.

**Helfer & Steuerung in Räumen** — `show_helpers_section_in_rooms: true` zeigt dem Bereich zugeordnete Helfer (`input_boolean`, `input_number`, `input_select`, `input_button`, `input_datetime`, `input_text`, `timer`, `counter`) und bedienbare `select`-, `number`-, `button`-, `siren`- und `remote`-Entitäten in einem eigenen Raum-Abschnitt. Konfigurations- und Diagnose-Entitäten bleiben ausgeschlossen. Standardmäßig aus.

**Melder & Sensoren in Räumen** — `show_sensors_section_in_rooms: true` zeigt Bewegungs-, Präsenz-, Wasser-, Rauch-, Gas-, CO-, Vibrations-, Sabotage- und Problem-Binärsensoren als Kacheln mit letzter Änderung. Die Raum-Badges bleiben unverändert; Tür-, Fenster- und Garagentorkontakte bleiben bei `show_window_contacts_in_rooms`/`show_door_contacts_in_rooms`/`show_garage_door_contacts_in_rooms`. Standardmäßig aus.

**Aktive Timer** — `show_timers_section: true` ergänzt die Übersicht um einen Abschnitt mit allen laufenden oder pausierten Timern. Er blendet sich live aus, sobald kein Timer läuft, und lässt sich wie die anderen Abschnitte frei platzieren. Ab Home Assistant 2026.10 tragen Timer-Kacheln (auch im Helfer-Block der Räume) native Start-, Pause- und Abbrechen-Tasten.

**Solltemperatur und Heizstatus auf Klima-Kacheln** — Thermostat-Kacheln zeigen rechts die eingestellte Temperatur mit −/+ Tasten, links Aktivität und Ist-Temperatur. Sie leuchten orange, solange wirklich geheizt wird, und blau beim Kühlen; in Bereitschaft ist das Symbol grau. Grundlage ist `hvac_action`, das auch Better Thermostat meldet. Geräte ohne diese Angabe behalten die native Kachel. Gilt für Räume, Klima-Ansicht und Favoriten; `show_climate_activity: false` schaltet die Hervorhebung aus.

**Erweiterte Kachel-Steuerung** — `extended_tile_controls: true` ergänzt ab Home Assistant 2026.11 Farblichter um den Farbton-Regler und Thermostate mit Solltemperatur um die Modus-Tasten (Lichter-, Klima- und Raum-Ansichten). Die zusätzlichen Bedienelemente stehen unter der Kachel, deshalb ist die Option standardmäßig aus.

**Rauch- & Gasmelder als Alert-Badge** — Ab Home Assistant 2026.11 erscheinen Rauch- und Gasmelder (`binary_sensor`) in den Raum-Badges als natives Alert-Badge, das bei Alarm rot hinterlegt ist und pulsiert. Ältere Versionen behalten das bisherige Badge.

**Raum als Abschnitt in anderen Dashboards** — Ab Home Assistant 2026.11 steht beim Hinzufügen eines Abschnitts unter **Automatischer Abschnitt → Community-Abschnitte** der Eintrag **Dashboard Strategy: Room** bereit. Er erzeugt einen Raum wie die Raum-Ansicht (Lichter, Klima, Rollos, Medien …) als einzelnen Abschnitt in jedem manuellen Abschnitts-Dashboard. Im Abschnitts-Editor wählst du den Bereich; weitere Optionen der Strategy (z.B. `show_locks_in_rooms`) lassen sich im YAML ergänzen:

```yaml
strategy:
  type: custom:dashboard-strategy-room
  area: wohnzimmer
  show_heading: true # Raumname als Überschrift mit den Raum-Badges
  show_locks_in_rooms: true
```

**Namen** — Ab Home Assistant 2026.4 setzt die Strategy Anzeigenamen mit derselben Funktion zusammen wie die eingebauten Karten (Gerät + Entität) und entfernt in Räumen wie bisher Bereichs- und Gerätenamen. Ältere Versionen nutzen weiter `friendly_name`.

```yaml
strategy:
  type: custom:dashboard-strategy
  show_helpers_section_in_rooms: true
  show_sensors_section_in_rooms: true
  show_timers_section: true
```

**Automationen & Skripte** — Optional können dem Bereich zugeordnete Automationen und Skripte in den Raum-Views angezeigt werden. Beide Optionen sind separat aktivierbar und standardmäßig aus.

**Fenster-, Tür- & Garagentorkontakte** — Optional können Fensterkontakte, Türkontakte und Garagentorkontakte (`device_class: garage_door`) als Badges in den Raum-Views angezeigt werden (`show_window_contacts_in_rooms`, `show_door_contacts_in_rooms`, `show_garage_door_contacts_in_rooms`). Drei getrennte Toggles im Editor, standardmäßig aus. Absolute Luftfeuchtigkeit (z.B. von der Thermal Comfort Integration, `g/m³`) und Radon (`device_class: radon` oder die Einheit `Bq/m³`/`pCi/L`) werden automatisch als Badge erkannt.

**Badge-Auswahl** — Ohne manuelle Auswahl erscheint höchstens ein automatisch erkanntes Badge pro Sensortyp. Bewegungs- und Präsenzmelder erscheinen dagegen einmal pro Gerät: Ein Flur mit Meldern im EG und OG zeigt beide, die Bewegungs-/Personen-/Tier-Sensoren einer Kamera bleiben ein einzelnes Badge. Sobald ein Typ im Editor kuratiert wurde, werden alle weiterhin ausgewählten Sensoren dieses Typs angezeigt. Das Ausblenden in der Badge-Gruppe wirkt nur auf Raumbadges und versteckt die Entität nicht in anderen Dashboard-Bereichen. Leistungs-, Energie-, Wasser- und Gassensoren gehören konsistent in den Energieblock.

**Ansichten** — Summary-Views (Lichter, Rollos, etc.) und Raum-Views können optional in der oberen Navigation angezeigt werden. Die Unterseiten für Licht, Rollos, Security, Batterien und Klima lassen sich außerdem separat aktivieren, wenn ihre Übersichtskachel ausgeblendet ist; Deep-Links und Custom-View-Positionierung bleiben dabei gültig.

**Benutzersichtbarkeit** — Im Strategy-Editor unter „Allgemein“ → „Wer sieht was“ lassen sich Views, ihre Einstiegspunkte auf der Übersicht und einzelne Übersichtsabschnitte pro Home-Assistant-Benutzer einblenden. Das ist reine Anzeigelogik und keine Zugriffskontrolle: ausgeblendete Views bleiben über ihre URL erreichbar. Nach Änderungen das Dashboard neu laden.

**Abschnitts-Metasteuerung** — Erzeugte Überschriften können gezielt ausgeblendet (`hidden_section_headings`) und Startseiten-Blöcke an Entity-Zustände gebunden werden (`section_visibility`).

**Lichter nach Etagen** — In der Lichter-View können Lichter nach Etagen gruppiert werden, mit Ein-/Ausschalt-Button pro Etage.

**Lichter alphabetisch sortieren** — Optional lassen sich Lichter nach Anzeigenamen statt nach letzter Änderung sortieren (`lights_sort_by: name`). Das gilt für Lichter-Ansicht, Raum-Ansichten und verschachtelte Lichtgruppen.

**Rollos nach Etagen** — Optional kann die Hauptgruppe der Rollos in der Rollos-Ansicht nach Etagen gegliedert werden (`group_covers_by_floors`). Markisen und Fenster bleiben dabei weiterhin eigene, ungeteilte Gruppen.

**Gruppierung nach Bereichen** — Lichter, Rollos und Batterien lassen sich zusätzlich nach Bereichen gliedern. Bei Lichtern und Rollos ist die Verschachtelung `Etage → Bereich → Entitäten` möglich; Batterien behalten ihre Statusgruppen und erhalten darin Bereichsblöcke samt „Ohne Bereich“.

**Versteckte Bereiche in Security/CCTV** — Auf der Übersicht ausgeblendete Bereiche bleiben aus Sicherheitsgründen standardmäßig in Security und CCTV sichtbar. Ihre Überschriften verlinken nicht auf eine nicht vorhandene Raumansicht. `hide_hidden_areas_in_security: true` aktiviert die Filterung ausdrücklich.

<p align="center">
  <img src="https://raw.githubusercontent.com/Cyberhunter88/dashboard-strategy/main/assets/Lichter-nach-Etagen-Gliedern.webp" alt="Lichter nach Etagen gliedern" width="800" />
</p>

Die [Konfigurationsreferenz](docs/configuration.md) beschreibt eigene Karten, Abschnitte, Views, Entity-Filterung und alle YAML-Optionen.

## Fehlerbehebung

Cache-Probleme, Dashboard-Prüfung und die Migration zu HACS werden in der [Fehlerdiagnose](docs/troubleshooting.md) erklärt.

## Sprache / Language

Die Strategy erkennt automatisch die Sprache aus deinen Home Assistant Einstellungen (**Einstellungen → Allgemein → Sprache**). Aktuell unterstützt:

| Sprache | Status |
|---------|--------|
| 🇩🇪 Deutsch | Vollständig |
| 🇬🇧 English | Vollständig |
| 🇭🇺 Magyar | Vollständig |
| 🇵🇱 Polski | Vollständig |
| 🇷🇺 Русский | Vollständig |

**Weitere Sprachen hinzufügen:** Erstelle nach dem Muster der bestehenden Dateien zwei Dateien: `src/translations/<code>.json` (z.B. `fr.json`) für die Dashboard-Texte und `src/translations/editor/<code>.json` für die Editor-Texte. Trage die Sprache je mit einer Zeile in `src/utils/localize.ts` und `src/editor/editor-translations.ts` ein und öffne einen Pull Request. Der Aufwand ist gering — im Wesentlichen müssen nur die Strings übersetzt werden.

<!-- ha-marketplace:exclude-start -->
## Contributing

Issues und Pull Requests sind willkommen! Bitte teste PRs gründlich in einem lokalen HA-Setup.

Entwicklerhinweise zu Datenfluss, Modulen, Caches und Tests stehen in der [Architektur](docs/architecture.md). Der [Release-Ablauf](RELEASE.md) beschreibt die Versionierung aus `package.json`.
<!-- ha-marketplace:exclude-end -->

## Lizenz

**Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)**

- **Teilen & Bearbeiten** erlaubt
- **Namensnennung** erforderlich (Original: [TheRealSimon42/dashboard-strategy](https://github.com/TheRealSimon42/dashboard-strategy))
- **Nicht kommerziell**
- **Weitergabe unter gleichen Bedingungen**

Siehe LICENSE-Datei für vollständige Details.

## Credits

- Home Assistant Community
- [js-yaml](https://github.com/nodeca/js-yaml) 4.3.2 (MIT) — YAML-Parser
- **Claude** (Anthropic) — Co-Entwickler und Nachtschicht-Begleiter

## Support

- **[GitHub Issues](https://github.com/Cyberhunter88/dashboard-strategy/issues)**

---

**Entwickelt mit Leidenschaft für die Home Assistant Community**
