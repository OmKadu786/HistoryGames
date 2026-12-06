---
name: "ChronoMap — Archival Broadsheet"
description: "Warm ivory archival paper, deep charcoal ink, vermilion stamp accents, and crisp 1.5px broadsheet rules for an interactive historical cartography game."
---

## Overview

ChronoMap is a historical and geopolitical map game designed like an archival cartographic broadsheet. The interface pairs warm ivory paper surfaces with deep charcoal ink rules, vermilion ink-stamp actions, and burnished brass highlights. Historical prompts are set in editorial serif, UI labels in crisp grotesque sans, and all years, coordinates, and scores in tabular monospace. The experience fits inside a locked `100dvh` zero-scroll viewport so the map stage and timeline remain the focal point.

## Colors

The palette anchors on **Archival Vermilion** (`#971F0C` / `#B93822`) for primary actions and ink stamps, **Burnished Brass** (`#81551B`) for streaks and historical eras, and warm ivory paper (`#FCF9F4`) for zero-glare reading.

```yaml
colors:
  accent: "#9A6B2F"
  success: "#1F5E43"
  on-success: "#FFFFFF"
  light:
    primary: "#971F0C"
    on-primary: "#FFFFFF"
    primary-container: "#B93822"
    on-primary-container: "#FFDDD7"
    secondary: "#81551B"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFC47F"
    on-secondary-container: "#794F15"
    tertiary: "#00537C"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#006CA0"
    on-tertiary-container: "#CFE8FF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FCF9F4"
    on-background: "#1C1C19"
    surface: "#FCF9F4"
    surface-dim: "#DCDAD5"
    surface-bright: "#FCF9F4"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F6F3EE"
    surface-container: "#F0EDE9"
    surface-container-high: "#EBE8E3"
    surface-container-highest: "#E5E2DD"
    on-surface: "#1C1C19"
    surface-variant: "#FEDBD4"
    on-surface-variant: "#59413C"
    outline: "#8D716B"
    outline-variant: "#E1BFB8"
    inverse-surface: "#31302D"
    inverse-on-surface: "#F3F0EB"
    inverse-primary: "#FFB4A5"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#FFB4A5"
    on-primary: "#650900"
    primary-container: "#B93822"
    on-primary-container: "#FFDDD7"
    secondary: "#F6BC78"
    on-secondary: "#472A00"
    secondary-container: "#684005"
    on-secondary-container: "#E6AE6B"
    tertiary: "#8FCDFF"
    on-tertiary: "#00344F"
    tertiary-container: "#006CA0"
    on-tertiary-container: "#CFE8FF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131411"
    on-background: "#E5E2DD"
    surface: "#131411"
    surface-dim: "#131411"
    surface-bright: "#3A3936"
    surface-container-lowest: "#0E0E0C"
    surface-container-low: "#1C1C19"
    surface-container: "#20201D"
    surface-container-high: "#2A2A27"
    surface-container-highest: "#353532"
    on-surface: "#E5E2DD"
    surface-variant: "#59413C"
    on-surface-variant: "#E1BFB8"
    outline: "#A88A84"
    outline-variant: "#59413C"
    inverse-surface: "#E5E2DD"
    inverse-on-surface: "#31302D"
    inverse-primary: "#AE301B"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

**Instrument Serif** sets historical prompts and featured gauntlet titles with archival authority. **Inter** handles UI navigation, mode titles, and 4-word subtitles. **JetBrains Mono** with `tabular-nums` renders all years, streaks, scores, and timeline ticks so numbers never jitter during slider scrub.

All icons are custom minimal inline `<svg>` glyphs with uniform `1.5px` stroke weight; do not load or use icon fonts.

```yaml
typography:
  display-lg:
    fontFamily: "Instrument Serif"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Instrument Serif"
    fontSize: 30px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Instrument Serif"
    fontSize: 34px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Instrument Serif"
    fontSize: 26px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Instrument Serif"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-xl:
    fontFamily: "JetBrains Mono"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
    fontFeature: "tnum"
  mono-xl-mobile:
    fontFamily: "JetBrains Mono"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
    fontFeature: "tnum"
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
    fontFeature: "tnum"
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
    fontFeature: "tnum"
```

## Layout & Spacing

ChronoMap uses a locked `100dvh` zero-scroll desktop layout (`max-width: 1200px` centered frame) built on an 8px spacing scale. The Lobby balances a compact top streak/audio bar, a featured hero card, and a spacious 2×3 mode grid. The Round screen allocates the majority of vertical space to the SVG historical map stage, anchored by a tactile bottom timeline console.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Following a **Sharp Broadsheet** strategy, ChronoMap avoids drop shadows and heavy blur. Hierarchy is established through crisp `1px` and `1.5px` ink rules (`outline` / `outline-variant`) and subtle tonal paper steps (`surface-container-lowest` cards resting on `surface` ivory). Interactive hover states shift border contrast to `on-surface` or `primary` rather than lifting with shadows.

## Shapes

Sharp, broadsheet-inspired geometry with minimal `2px` corners on cards and buttons, `4px` on map stage frames, and `9999px` reserved strictly for timeline slider thumbs and status dots.

```yaml
rounded:
  sm: 2px
  DEFAULT: 2px
  md: 4px
  lg: 6px
  xl: 8px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and mechanical. Slider ticks respond instantaneously (`80ms`), card hovers settle cleanly (`120ms`), and the signature **Ink Stamp** guess reveal lands with a decisive spring-like deceleration (`220ms`) accompanied by a subtle Web Audio API chime.

```yaml
motion:
  tick-snap:
    duration: 80ms
    delay: 0ms
    timingFunction: ease-out
  card-hover:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  ink-stamp:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

## Voice & Content Strategy

- **Tone**: Curatorial, concise, historically grounded—never gamified fluff.
- **Capitalisation**: Title Case for game modes and proper historical treaties; Sentence case for prompts and controls.
- **Subtitles**: Exactly 4-word descriptions on Lobby mode cards (e.g., `Pinpoint the exact year`).
- **Numbers**: Always `tabular-nums` in JetBrains Mono for years (`1815–2025`), streak counts, and point deltas.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Slider** → `@components/slider.html` — `slider-continuous`, `slider-discrete`, `slider-range`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
