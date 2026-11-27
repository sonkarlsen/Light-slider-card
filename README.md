# Light Slider Card

A compact dashboard card for one light in Home Assistant. Tap the icon to switch the light on or off, drag the bar to dim it, and tap the name to open its details.
English and Norwegian (bokmål). [Norsk nedenfor](#norsk).

| Light theme | Dark theme |
|---|---|
| ![Light Slider Card in a light theme](images/screenshot-light.png) | ![Light Slider Card in a dark theme](images/screenshot-dark.png) |

- One slim row per light: icon, name with brightness, and a wide dimming bar that is easy to hit on a phone.
- Uses the colours of your active Home Assistant theme in light and dark mode: the theme's light colour (`state-light-active-color`) for lights that are on, and the theme's card, text and divider colours for the rest.
- Dragging the bar of a light that is off turns it on at that brightness.
- Lights that can't be dimmed show only the on/off icon. Unavailable lights are dimmed out.
- Works with the visual card editor and with cards that generate cards, such as auto-entities.
- Language follows your Home Assistant profile.

## Install

**HACS (recommended)**

1. In HACS, open **⋮ → Custom repositories** and add `https://github.com/sonkarlsen/light-slider-card` with type **Dashboard**.
2. Install **Light Slider Card**.
3. Reload the browser (Ctrl+F5). In the companion app: **Settings → Companion app → Debugging → Reset frontend cache**.

**Manual**

1. Copy `light-slider-card.js` to `/config/www/`.
2. Under **Settings → Dashboards → ⋮ → Resources**, add `/local/light-slider-card.js` as a **JavaScript module**.
3. Reload the browser.

## Use

```yaml
type: custom:light-slider-card
entity: light.living_room
```

| Option | Default | Description |
|---|---|---|
| `entity` | required | A `light.` entity. |
| `name` | the entity's name | Text shown on the card. |
| `icon` | the entity's icon | For example `mdi:ceiling-light`. |
| `show_percentage` | `true` | Show the brightness as a percentage under the name. |
| `color` | theme's light colour | Any CSS colour, for example `"#ffb74d"`. |

Several lights at once with [auto-entities](https://github.com/thomasloven/lovelace-auto-entities):

```yaml
type: custom:auto-entities
card:
  type: vertical-stack
card_param: cards
filter:
  include:
    - domain: light
      area: living_room
      options:
        type: custom:light-slider-card
```

## Theming

The card follows your theme. To give it its own light colour without changing the theme, set `color` on the card, or add `light-slider-card-color` to your theme.

---

## Norsk

Et kompakt dashbordkort for ett lys i Home Assistant. Trykk på ikonet for å slå lyset av eller på, dra i baren for å dimme, og trykk på navnet for detaljer.

- Én slank rad per lys: ikon, navn med lysstyrke, og en bred dimmebar som er lett å treffe på mobil.
- Bruker fargene i temaet ditt, i lyst og mørkt modus: temaets lysfarge (`state-light-active-color`) for lys som er på, og temaets kort-, tekst- og strekfarger ellers.
- Drar du i baren på et lys som er av, slås det på med den lysstyrken.
- Lys som ikke kan dimmes, viser bare av/på-ikonet. Utilgjengelige lys er nedtonet.
- Fungerer med den visuelle korteditoren og med kort som lager kort, som auto-entities.
- Språket følger profilen din i Home Assistant.

### Installering

1. I HACS: **⋮ → Egendefinerte repositorier**, legg til `https://github.com/sonkarlsen/light-slider-card` med type **Dashbord**.
2. Installer **Light Slider Card**.
3. Last nettleseren på nytt (Ctrl+F5). I appen: **Innstillinger → Companion app → Feilsøking → Tilbakestill frontend-hurtigbuffer**.

### Bruk

```yaml
type: custom:light-slider-card
entity: light.stue
```

Valgene `name`, `icon`, `show_percentage` og `color` er beskrevet i tabellen over.
