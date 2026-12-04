# Release Notes

## v0.4.3-pre.4

### Fixed

**Malformed aircraft photo URLs rendered as broken images (#46).**

The Flightradar24 integration can report sideview thumbnail URLs with the scheme
duplicated, for example
`https:https://www.flightradar24.com/static/images/sideviews/thumbnails/C172.jpg`. The
card passed that value straight into the flight-list image template's `src`, so the
browser treated it as a malformed URL and showed a broken image.

The card now normalizes `aircraft_photo_small` before rendering: it collapses repeated
leading `http(s):` schemes and upgrades protocol-relative `//...` URLs to `https://...`.
Valid URLs are unchanged. Because normalization happens on the flight object used by
template rendering, custom `img_element` templates are covered as well as the default
template.

## v0.4.3-pre.3

### Added

**Label text color**

`radar.callsign-label-color` only ever set the label *background*; the text color was
hard-coded to `var(--primary-text-color)`. That made a dark label background in a light
theme show dark text. New `radar.callsign-label-text-color` sets the text color:

```yaml
radar:
    callsign-label-color: 'rgba(255,255,255,0.85)|rgba(0,0,0,0.85)'
    callsign-label-text-color: '#111111|#f5f5f5'
```

The default is unchanged (`var(--primary-text-color)`).

**Light/dark pickers in the visual editor**

Every radar color row now has a **Dark** checkbox next to the color picker. Checking it
enables a second picker that controls the dark-theme value and stores the option as
`light|dark`. Unchecking it drops the dark part and stores a single value. This covers
the five radar colors, both label colors and the custom marker color overlay.

**Custom marker color overlay follows the theme**

`radar.aircraft-marker.*.aircraft-marker-color-overlay` now accepts `light|dark` too. The
resolved color is part of the marker canvas cache key, so switching themes redraws the
marker instead of reusing the previous theme's image.

## v0.4.3-pre.2

### Added

**Configurable aircraft label**

The label next to each aircraft marker was hard-coded to the callsign (or the
registration when there was no callsign) at a fixed 9px. Both are now configurable:

- `templates.radar_label` controls the label content and can use any flight field, e.g.
  `${flight.callsign} · ${flight.aircraft_code}` for `KLM1412 · B738`.
- `radar.callsign-label-font-size` sets the label font size, e.g. `12px`.

Existing configurations keep their current appearance: the default template still renders
`callsign ?? registration ?? 'n/a'` at 9px.

**Light/dark theme values**

Every radar color option and `callsign-label-font-size` now accept an optional dual value
`"light|dark"`, for example `callsign-label-color: 'rgba(255,255,255,0.8)|rgba(0,0,0,0.8)'`.
The first part is used with light themes and the second with dark themes. The dark theme is
detected from the active Home Assistant theme, falling back to the OS preference. A single
value works exactly as before, and an empty part falls back to the other part.

**Label settings in the visual editor**

Radar > Aircraft Marker is now **Aircraft Marker & Label** and exposes the label color and
font size directly. The color picker shows the light part of a dual value and keeps the
dark part when a new color is picked. This is the only change since `v0.4.3-pre.1`.

## v0.4.3-pre.1

### Added

**Configurable aircraft label**

The label next to each aircraft marker was hard-coded to the callsign (or the
registration when there was no callsign) at a fixed 9px. Both are now configurable:

- `templates.radar_label` controls the label content and can use any flight field, e.g.
  `${flight.callsign} · ${flight.aircraft_code}` for `KLM1412 · B738`.
- `radar.callsign-label-font-size` sets the label font size, e.g. `12px`.

Existing configurations keep their current appearance: the default template still renders
`callsign ?? registration ?? 'n/a'` at 9px.

**Light/dark theme values**

Every radar color option and `callsign-label-font-size` now accept an optional dual value
`"light|dark"`, for example `callsign-label-color: 'rgba(255,255,255,0.8)|rgba(0,0,0,0.8)'`.
The first part is used with light themes and the second with dark themes. The dark theme is
detected from the active Home Assistant theme, falling back to the OS preference. A single
value works exactly as before, and an empty part falls back to the other part.

### Changed

The visual editor shows the light part of a dual value in its color pickers and preserves
the dark part when a new color is picked.


## v0.4.2

### Fixed

Background map tiles returned `403 Access Blocked (Referer required)` and never loaded.

Home Assistant serves the frontend with a `same-origin` referrer policy, which strips the
`Referer` header from cross-origin requests. OpenStreetMap's tile servers reject tile
requests that arrive without a `Referer`, so the `color` (OpenStreetMap) and `topo`
(OpenTopoMap) background maps failed to render entirely.

The tile layer now sets `referrerPolicy: "strict-origin-when-cross-origin"`, which sends
the site origin to tile servers. It is applied to every background-map provider, so
`satellite` (Esri), `light`/`dark`/`voyager` (CARTO) and `bw`/`outlines` (Stadia) get it
too. This applies to the radar background map and to the map preview in the visual editor.

This is the stable release of `v0.4.2-pre.1`; the code is unchanged from that prerelease.

## v0.4.2-pre.1

### Fixed

Background map tiles returned `403 Access Blocked (Referer required)` and never loaded.

Home Assistant serves the frontend with a `same-origin` referrer policy, which strips the
`Referer` header from cross-origin requests. OpenStreetMap's tile servers reject tile
requests that arrive without a `Referer`, so every background map — including the
`color` (OSM), `topo` and `light`/`dark`/`voyager` (CARTO) styles — failed to render.

The tile layer now sets `referrerPolicy: "strict-origin-when-cross-origin"`, which sends
the site origin to tile servers. This applies to the radar background map and to the map
preview in the visual editor.

## v0.4.1

### Removed the `custom:flightradar24-card` backwards-compatible alias

Earlier versions kept a guarded alias that registered `custom:flightradar24-card` when that name was not yet taken. A custom element type can only be registered once, however, so the guard was a race: if this card loaded before the Flightradar24 integration's built-in card, the alias claimed the name and the integration's card failed to load with `Failed to execute 'define' on 'CustomElementRegistry': the name "flightradar24-card" has already been used` on every dashboard load.

The alias is now removed. The card only registers as **`custom:flightradar24-radar-card`** and no longer collides with the integration's card.

### Action required

Update any remaining `custom:flightradar24-card` cards on your dashboards to `custom:flightradar24-radar-card`. All other configuration options are unchanged.

## v0.3.0

### Breaking change: card type renamed to `custom:flightradar24-radar-card`

The Flightradar24 integration now ships its own built-in card registered as `custom:flightradar24-card` — the same type this card previously used. Since a custom element type can only be registered once, the two cards can no longer coexist under that name. This card is now registered as **`custom:flightradar24-radar-card`**.

### Updating your configuration

The Flightradar24 integration's built-in card now owns the `custom:flightradar24-card` type, so update every card on your dashboards to keep using this card:

The card **type** cannot be changed in the visual card editor — it has to be updated in the dashboard's raw YAML configuration:

1. Open the dashboard, click the edit (pencil) icon, then the three-dot menu (⋮) and select **Raw config editor** (or edit `ui-lovelace.yaml` directly if your dashboards use YAML mode).
2. Replace `type: custom:flightradar24-card` with `type: custom:flightradar24-radar-card`.

```yaml
type: custom:flightradar24-radar-card
```

That is the only change required — all other configuration options are unchanged.

### What's new

- Card is registered as `custom:flightradar24-radar-card`, with a guarded `custom:flightradar24-card` alias for backward compatibility.
- The card now appears in the Add card dialog's **"By entity"** suggestions for your Flightradar24 flights sensor.
- Added a live preview in the **Add card** dialog (listed as "Flightradar24 Radar Card").

## v0.3.0-pre.2

### Fixed

- The "By entity" card suggestion now returns the config with the full `custom:flightradar24-radar-card` type. Previously the prefix was missing, so picking the suggestion from the entity tab showed "Unknown type encountered".

## v0.3.0-pre.1

### Renamed card type to avoid conflict with the Flightradar24 integration

The Flightradar24 integration now ships a built-in card registered as `custom:flightradar24-card` — the same type this card used. Because a custom element name can only be registered once, the two cards could not coexist.

This card is now registered as **`custom:flightradar24-radar-card`** instead.

### Migration

Existing dashboards keep working **if the Flightradar24 integration is not installed** (the old `custom:flightradar24-card` type is kept as an alias when that name is not taken by another card).

If you **have the Flightradar24 integration installed**, the integration's card takes over the `custom:flightradar24-card` type. Update your cards to keep using this card:

1. In the dashboard editor, edit the card.
2. Change the card **Type** to `custom:flightradar24-radar-card`.
3. Or, in YAML, replace `type: custom:flightradar24-card` with `type: custom:flightradar24-radar-card`.

All other configuration options are unchanged.

### Other changes

- The card now appears in the Add card dialog's **"By entity"** suggestions for your Flightradar24 flights sensor.
- Added a preview in the **Add card** dialog (card is listed as "Flightradar24 Radar Card").
