# 03 — Design System Proposal

## 1. Color Palettes (Light + Dark + Selectable Devotional Themes)
- **Vrindavan Ivory (Default Light)** — already in `mobile/src/theme/colors.ts`:
  - Background: `#FFF8E7` | Surface: `#FFFDF7` | Primary: `#803D45` (Maroon) | Accent: `#E8A34B` (Saffron) | Secondary: `#28665B` (Peacock Green) | Subtle: `#D98BA0` (Lotus Pink) | Text: `#392B25`
- **Sandhya Dark (Dark Mode)**:
  - Background: `#1A1412` | Surface: `#261D1A` | Primary: `#E8A34B` (Saffron) | Accent: `#D98BA0` (Lotus Pink) | Secondary: `#4CA696` | Text: `#F7EFE2`
- **Yamuna Peacock (Selectable Theme)**:
  - Background: `#F3F8F6` | Surface: `#FFFFFF` | Primary: `#28665B` | Accent: `#E8A34B`

## 2. Typography
- Keep clean system sans-serif + Devanagari-friendly line heights (`lineHeight: fontSize * 1.45` for Sanskrit/Hindi).
- Scale: `Display (32)`, `Title (24)`, `Subtitle (18)`, `Body (15)`, `Caption (12)`, `Counter (52, tabular-nums)`.

## 3. Spacing, Elevation & Motion
- 4pt/8pt grid (`4, 8, 16, 24, 32`).
- Restrained card borders (`1px` `#E8D8BE` in light, `#3A2D28` in dark) over heavy drop shadows.
- Meaningful motion only: subtle scale on `JapCounter` tap, smooth bead highlight in `VirtualMala`.
