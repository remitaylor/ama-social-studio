# Social Studio

**by AMA Technology.** An internal, multi-brand social media management platform for AMA's marketing team. You plan, write, approve, schedule and measure posts for every AMA brand in one place.

> **Prototype status:** everything runs on deterministic **demo data**. There is no real sign-in and no database, and nothing connects to Facebook, Instagram or LinkedIn. Nothing is ever published. The prototype is built as if those capabilities will exist, so the workflows are clear for the engineers who build the production product.

Live preview: https://ama-social-studio.vercel.app (deployed by Vercel from `main`).

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint       # ESLint (next/core-web-vitals + TypeScript)
npm run typecheck  # tsc --noEmit
npm run build      # production build
```

Requires Node.js 20.9+ (Vercel uses Node 24/26).

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4 (CSS-first tokens in `src/app/globals.css`) |
| Components | shadcn/ui (Radix primitives) in `src/components/ui` |
| Icons | Lucide |
| Charts | Recharts via the shadcn `chart` wrapper |
| Font | Plus Jakarta Sans via `next/font` |
| Toasts / command palette | sonner, cmdk |

## Project structure

```
src/
  app/                 Routes (one folder per module) + root layout and global styles
  components/
    ui/                shadcn/ui primitives (generated, lightly customised)
    layout/            App shell: sidebar, workspace switcher, top bar, search, notifications
    dashboard/         Overview dashboard sections
    composer/          Basic draft composer and channel previews
    modules/           Placeholder template + data previews for modules built in later prompts
    shared/            Logo, status badge, channel icon, avatars, demo badge, page header
  data/                Mock data (brands, accounts, users, posts, campaigns, assets, analytics…)
  lib/                 Formatting, analytics selectors, local storage stores, workspace state
  types/               Shared domain types (Brand, SocialAccount, Post, Campaign, Asset, …)
docs/
  product-scope.md     What the product is, who it's for, roadmap
  design-system.md     Tokens, components and UI rules
```

## What works in this iteration (Prompt 01)

- **App shell.** It has a collapsible sidebar (icon rail on desktop, drawer on mobile, with the state remembered in a cookie). The top bar has breadcrumbs, global search (⌘K) over posts, campaigns, assets, brands and pages, a notifications popover with "mark all read", and a profile menu.
- **Workspace selector.** It switches between *All AMA brands*, each organization, and each practice network. The choice persists across pages (localStorage) and filters the dashboard, the approvals badge and the module previews.
- **Overview dashboard.** It shows KPIs with period-over-period change, a performance chart (audience, reach and engagements by channel), a Needs Your Attention panel, upcoming content, a channel breakdown, a brand performance table with sparklines, top-performing posts and recent team activity. Date range: 7, 30 or 90 days.
- **Create post (basic composer).** Pick a brand, channels and an optional campaign, then write a caption with per-channel character counts. Media comes from the asset library, and live Facebook, Instagram and LinkedIn previews update as you type. There are also readiness checks. **Save draft** stores the post in this browser; drafts appear under *Content* and can be reopened or deleted. *Schedule* and *Submit for review* explain that they aren't connected yet. They never fake a successful publish.
- **Every module route exists:** Calendar, Content, Campaigns, Approvals, Inbox, Analytics, Asset Library, Brands & Accounts, AI Studio, Settings and Help. Each page shows its planned capabilities, the roadmap prompt that builds it, and a working preview of its demo data.

## Demo data

- The brand structure mirrors the AMA corporate site. AMA Enterprise contains AMA Corporate, AMA Practices (with five practice networks, including Missouri Valley RMC), AMA LTC, and Post-Acute Medical Services.
- **The demo clock is fixed** at 15 Dec 2026, 9:00 AM Central (`src/data/demo-clock.ts`), so dates and charts are stable.
- **Analytics are generated deterministically** from a seeded PRNG (`src/data/analytics.ts`), so the same brand and range always shows the same numbers.
- **All accounts are illustrative** (`isDemo: true`). One account needs reconnecting and one is not connected, so those states can be designed for.
- **Photos are AI-generated placeholders.** No real patients, providers or credentials appear anywhere.

## Known limitations

- No authentication, roles or permissions enforcement; the current user is always Remi Taylor.
- No backend: local drafts live in `localStorage` (key `social-studio:drafts`) and are per-browser.
- No platform APIs: publishing, scheduling, inbox sync and analytics ingestion are simulated or disabled.
- The composer uses one caption for all channels; per-channel variants arrive in Prompt 03.

## Future integrations (for developers)

| Capability | Likely approach |
| --- | --- |
| Auth & SSO | Microsoft Entra ID (AMA's identity provider) via Auth.js or Clerk |
| Database | Postgres (e.g. Neon via the Vercel Marketplace) behind a typed data layer that matches `src/types` |
| Social publishing | Meta Graph API (Facebook Pages, Instagram Business) and the LinkedIn Marketing API, with a durable job queue for scheduled posts |
| Media | Object storage (e.g. Vercel Blob) with approval and consent metadata |
| Analytics | Nightly ingestion jobs per account → daily stats table shaped like `DailyStat` |

The mock modules in `src/data` and the selectors in `src/lib/analytics.ts` are the seams where real data sources plug in.

## Roadmap

01 Foundation & Dashboard (this iteration), then:
- 02 Brands & Accounts
- 03 Content Studio
- 04 Content Calendar
- 05 Content Management
- 06 Approvals & Collaboration
- 07 Asset Library
- 08 Campaign Management
- 09 Analytics & Reporting
- 10 Social Inbox
- 11 AI Studio
- 12 Settings & Permissions
- 13 QA & Developer Handoff
