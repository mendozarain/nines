# Nines Design System — Pixel v1

Approved design system for Nines (light + dark themes, top-tabs Focus layout, segmented block meters, pixel-grid bar charts, dotted trend lines, and pixel-art empty states).

## Foundations (Dark / Light)

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| `--bg` | `#070708` | `#F5F5F6` | Page canvas |
| `--surface` | `#0F0F11` | `#FFFFFF` | Panels & cards (1px `--line` border) |
| `--surface-2` | `#17171A` | `#F4F4F6` | Stat tiles, inputs, segmented control wells |
| `--line` | `#232327` | `#E7E7EA` | Hairline borders & dividers |
| `--text` | `#F4F4F5` | `#0A0A0B` | Primary ink |
| `--text-muted` | `#85858F` | `#6E6E78` | Labels & secondary copy |
| `--inv-bg` / `--inv-text` | `#F4F4F5` / `#0A0A0B` | `#0A0A0B` / `#FFFFFF` | Active tabs, primary CTA, segmented pill |
| `--s1` / `--blue` | `#2F6BFF` | `#1F5BF0` | Brand mark, primary data series |
| `--s2` / `--cyan` | `#22B8E6` | `#0EA2D1` | Secondary data series |
| `--pos` / `--warn` / `--neg` | `#3DD68C` / `#F5A524` / `#FF5C63` | `#12A15E` / `#B86E00` / `#D93036` | Semantic status dots & badges |
| Type | `Geist` + `Geist Mono` | `Geist` + `Geist Mono` | UI sans + mono for TINs/invoice codes |

## Layout (Focus top-tabs)

- Sticky 60px top bar: 3×3 pixel blue `BrandMark` + top tabs (`Today`, `Sales`, `Expenses`, `Customers`, `Taxes`, optional `Fuel`, `Books`) + `Search ⌘K` + `☀/☾` theme toggle + user avatar menu.
- Contextual sub-navigation strip for multi-page tabs (`Sales`, `Expenses`, `Taxes`, `Fuel`, `Books`).
- Breadcrumbs (`<Business> › <Section>`) above page content inside a `1320px` max-width container.
- Theme switches automatically via OS preference, `?theme=light|dark`, or the top-bar toggle (`localStorage("nines-theme")`).

## Data Viz & Personality

- **Block meters** (`BlockMeter`): segmented progress bars for tender share, monthly margin, credit limits, and fuel tank levels.
- **Pixel bar charts** (`PixelBarChart`): stacked square-pixel grids with dashed horizontal gridlines.
- **Dotted trend charts** (`DottedTrendChart`): dotted polylines with point markers for 14-day sales.
- **Pixel-art empty states** (`PixelArt`): 8 theme-aware illustrations (`pump`, `coins`, `receipt`, `done`, `search`, `drum`, `plug`, `cat`) paired with warm, concise copy — always plain when money is short.
- **Loading & list endings**: blinking block skeletons (`PixelSkeleton`, no spinners) and dashed end-of-list dividers (`EndOfList`).

## Code map

| Piece | File |
| --- | --- |
| Tokens & utilities | `app/app.css` |
| Pixel art & brand mark | `app/components/pixel-art.tsx` |
| Block meters, charts, skeletons | `app/components/pixel-viz.tsx` |
| Shell & top-tabs nav | `app/routes/app-layout.tsx` |
| Today dashboard | `app/routes/dashboard.tsx` |
| Empty states & page chrome | `app/components/empty-state.tsx`, `app/components/page.tsx` |
