# Design system

Light, calm and data-dense: soft canvas, white cards, one violet accent, and pastel secondaries for data. Tokens live in `src/app/globals.css` (Tailwind v4 `@theme inline`).

## Color
| Token | Hex | Use |
| --- | --- | --- |
| `canvas` / `--background` | `#F8F9FC` | App background |
| `card` | `#FFFFFF` | Surfaces |
| `ink` / `--foreground` | `#202438` | Primary text |
| `muted-foreground` | `#646A82` | Secondary text |
| `border` | `#E6E8F0` | Hairlines |
| `violet` / `--primary` | `#7864D8` | Primary actions, active states, chart series 1 |
| `violet-ink` | `#5B47C2` | Violet text on lavender (meets AA contrast) |
| `lavender` / `--accent` | `#EEE9FC` | Active nav, selected states |
| `coral` | `#F2A58D` | Data accent; `coral-ink` `#B5543A` for text |
| `mint` | `#83CBB6` | Data accent / positive; `mint-ink` `#2E7D68` |
| `sky` | `#80B4E8` | Data accent / info; `sky-ink` `#2F6AA6` |
| `amber` | `#F1CC80` | Data accent / pending; `amber-ink` `#8A6314` |

Each accent has a `*-soft` tint for chip backgrounds. Pastels are **never** used for body text. Use the `*-ink` partner instead.

Chart series order: violet, mint, coral, sky, amber (`--chart-1..5`). Channels: Facebook violet, Instagram mint, LinkedIn coral. Brand colors are defined per brand in `src/data/brands.ts`.

## Type
Plus Jakarta Sans.
- Page title: 28px / bold
- Card title: 16px / semibold
- Body: 14px
- Meta: 12px
- Overlines: 11–12px uppercase, tracking-wide

Use tabular numerals for metrics.

## Shape & depth
- Cards: `.surface`, which is `rounded-xl` (12px), a 1px border and `shadow-card` (a very soft two-layer shadow).
- Inner tiles: `rounded-lg` (10px). Pills: `rounded-full`.
- Popovers and menus use `shadow-pop`.
- Minimal gradients: only chart fills and the AI Studio hint panel.

## Layout
- Sidebar is 240px (15rem); it collapses to a 48px icon rail and becomes a drawer below 768px.
- Content is capped at 1600px with 16, 24 and 32px gutters.
- Dashboard grids are 3 columns at ≥1280px (2+1 rows) and single column below. Wide tables scroll horizontally inside their card.

## Status chips
| Status | Style |
| --- | --- |
| Draft | slate |
| In review | amber-soft / amber-ink |
| Changes requested | coral-soft / coral-ink |
| Approved | mint |
| Scheduled | lavender / violet-ink |
| Publishing | sky |
| Published | mint |
| Failed | red |
| Archived | slate muted |

Defined in `src/lib/status.ts`.

### Connection status (social accounts)
| Status | Label | Style |
| --- | --- | --- |
| connected | Connected (Demo) | mint |
| needs_reconnect | Needs reconnection (Demo) | amber |
| error | Error (Demo) | red |
| disconnected | Disconnected | coral |
| not_connected | Not connected | slate |

Defined in `accountStatusMeta` in `src/lib/channels.ts`. The "(Demo)" suffix stays until real OAuth exists. Brand **health** rolls up its accounts: *Healthy* means everything is connected, *Partially connected* means nothing needs attention but some accounts aren't connected yet, *Needs attention* means at least one account is reconnect, error or disconnected, and *No accounts* means none are linked.

### Content Studio states
| State | Style |
| --- | --- |
| Master caption | violet note, "n/m inherit" counter on the tab |
| Inherits master | dashed outline chip with a lock, hollow dot on the account tab |
| Customized | solid violet chip, filled violet dot on the account tab and preview chip |
| Readiness: blocking / warning / recommendation / complete | red / amber / sky / mint |
| Asset review: Demo / Review / Approved | slate / amber / mint |

## Components
- shadcn/ui primitives: Button, Card, Select, Dialog, Popover, Command, Sidebar, Table, Tabs, ToggleGroup, Tooltip, Sheet, and others.
- Brands module: `BrandCard`/`BrandListRow`, `HierarchyTree` (`role=tree`), `AccountsInventory` (cards <1024px, table ≥1024px), `KindBadge`, `HealthIndicator`, `AccountStatusBadge`, `IllustrativeNote` (amber dashed callout for placeholder content), and `SaveBar` (a sticky dark bar for unsaved edits on profile tabs).
- Content Studio (`src/components/composer`): `PublishTo`, `CaptionEditor` (format picker, version tabs, `CaptionField` with toolbar), `MediaStrip` + `AssetPicker`, `PreviewPanel` (Facebook, Instagram, LinkedIn), `ReadinessPanel`, `BrandGuide` (non-modal sheet), `ReviewDialog`, `ScheduleDialog`, `OrganizePanel`. Layout: `lg:grid-cols-[3fr_2fr]` with a sticky aside; Editor/Preview toggle below 1024px.
- Shared app components: `PageHeader`, `StatusBadge`, `ChannelIcon`/`ChannelStack`, `BrandAvatar`/`BrandDot`, `UserAvatar`, `PostThumb`, `DemoBadge`, `Logo`.

## Rules
- No emoji icons. Use Lucide only.
- Channel marks are neutral letterforms in network hues, not third-party logos.
- No dead buttons. An unbuilt action explains itself with a toast or dialog, and **never** simulates a successful live publish.
- Mark mock numbers with the **Demo data** badge. Mark placeholder brand content (logos, guidelines, account records) with an `IllustrativeNote`.
- Long brand names wrap to two lines or truncate with a `title` tooltip. Never cut them off silently.
- A zero change shows as a neutral "—" or "0%" with a flat icon, never green or red.
- Every layout must work at 1920px, 1366px, about 820px (tablet) and 390px.
- No horizontal page scroll at any size.
- Previews never show "Sponsored", engagement counts, publish dates or success states. They are always labeled as previews.
- Internal fields (title, notes, tags, objective) never appear in previews.
- Focus states use the violet ring. Every icon-only button has an `aria-label`.
