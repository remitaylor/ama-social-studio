# AMA Social Media Manager

Internal tool for AMA Marketing to plan, approve, publish and measure social posts for every AMA brand (AMA Corporate and the practice networks) in one place.

**This is a clickable prototype.** It uses mock data: there is no real sign-in and no real platform APIs. Developers will build the real product from it, so treat the screens and the **Spec notes** panel at the bottom of each screen as the spec.

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind CSS 3
- `lucide-react` icons, Inter font (`@fontsource-variable/inter`)
- Deploys on Vercel: import the GitHub repo and keep the defaults.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks)
npm run lint
```

## Scope and phases

| Phase | Screens | Status |
| --- | --- | --- |
| 1 · Core CMS | Overview, Content calendar, Compose (multi-platform preview), Approvals, Asset library | Prototype screens in place |
| 2 · Insights | Analytics, Reports, Best times, Benchmarks | Placeholders with planned scope |
| 3 · Engagement | Unified inbox, Listening, Alerts (AI reply suggestions live in the inbox) | Placeholders with planned scope |
| Foundation | Connections (Meta, LinkedIn, X, TikTok, YouTube), Settings | Placeholders, mocked |

## Where things live

| Path | What |
| --- | --- |
| `src/lib/tokens.ts` | Colours, radii, shadows (AMA logo navy `#07345C` and blue `#2CA6D2`). Tailwind reads from here. |
| `src/lib/nav.ts` | Sidebar groups, routes and which phase each screen belongs to |
| `src/lib/mock/` | Mock brands (workspaces), accounts, posts, assets, platforms. Fixed "today" is **Tue 15 Dec 2026** (`today.ts`) so demos always line up. |
| `src/components/shell/` | App shell: sidebar, top bar, mobile drawer, brand switcher |
| `src/components/views/` | One file per Phase 1 screen |
| `src/components/ui/` | Shared pieces: page header, platform badge, status pill, spec notes, coming-soon page |

## Design notes

- Brand switcher in the sidebar filters every screen (All brands, AMA Corporate, Southern Primary Care, St. Louis Area, Southeast Missouri, Missouri Valley Regional, Ohio).
- Post workflow: Draft → In review → Approved → Scheduled → Published, with "Changes requested" sending a post back to its author. Colours for each status live in `tokens.ts`.
- Platform badges use text glyphs, not third-party logos, until brand assets are cleared.
- Layout is checked at 1920px (large monitor), 1366px (laptop) and 390px (phone). Below 1024px the sidebar becomes a drawer; on phones the calendar shows as a list.
- Names in the mock data are made up.
