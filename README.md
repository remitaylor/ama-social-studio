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
npm test           # unit tests (Vitest) for the content model, readiness rules and time zones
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
    brands/            Brands & Accounts: directory, account inventory, hierarchy tree, profile tabs, dialogs
    composer/          Content Studio: publish-to, caption editor (master + per-account), media, previews,
                       readiness, Brand Guide sheet, review/schedule prep dialogs, internal organization
    content/           Drafts list used by the Content module
    modules/           Placeholder template + data previews for modules built in later prompts
    shared/            Logo, status badge, channel icon, avatars, demo badge, page header
  data/                Mock data (brands, accounts, users, posts, campaigns, assets, analytics…)
  lib/                 Formatting, analytics selectors, local storage stores, workspace state
    org/               Brand & account data layer: hierarchy helpers, repository (validated ops), store (localStorage)
    content/           Content data layer: model (pure ops + migration), platform rules, readiness rules, time zones, store
  types/               Shared domain types (Brand, SocialAccount, Post, Campaign, Asset, …)
docs/
  product-scope.md     What the product is, who it's for, roadmap
  design-system.md     Tokens, components and UI rules
```

## What works (Prompt 01)

- **App shell.** It has a collapsible sidebar (icon rail on desktop, drawer on mobile, with the state remembered in a cookie). The top bar has breadcrumbs, global search (⌘K) over posts, campaigns, assets, brands and pages, a notifications popover with "mark all read", and a profile menu.
- **Workspace selector.** It switches between *All AMA brands*, each organization, and each practice network. The choice persists across pages (localStorage) and filters the dashboard, the approvals badge and the module previews.
- **Overview dashboard.** It shows KPIs with period-over-period change, a performance chart (audience, reach and engagements by channel), a Needs Your Attention panel, upcoming content, a channel breakdown, a brand performance table with sparklines, top-performing posts and recent team activity. Date range: 7, 30 or 90 days.
- **Create post (basic composer).** Pick a brand, channels and an optional campaign, then write a caption with per-channel character counts. Media comes from the asset library, and live Facebook, Instagram and LinkedIn previews update as you type. There are also readiness checks. **Save draft** stores the post in this browser; drafts appear under *Content* and can be reopened or deleted. *Schedule* and *Submit for review* explain that they aren't connected yet. They never fake a successful publish.
- **Every module route exists:** Calendar, Content, Campaigns, Approvals, Inbox, Analytics, Asset Library, Brands & Accounts, AI Studio, Settings and Help. Each page shows its planned capabilities, the roadmap prompt that builds it, and a working preview of its demo data.

## What works (Prompt 02: Brands & Accounts)

- **`/brands`** has four live metrics (active brands, social accounts, healthy connections, needing attention) and three tabs. The tab, view and filters are kept in the URL.
  - **All brands:** grid or list. Search, filter (type, parent, channel, health, status) and sort (hierarchy, name, accounts, attention). Each card has a context menu: view, edit, set as workspace, add child, add account, archive or restore.
  - **Social accounts:** an inventory of every account, showing platform, handle, brand, type, status (Connected (Demo), Needs reconnection (Demo), Error (Demo), Disconnected, Not connected), last sync, capabilities and actions. Search and filter by platform, brand and status. Accounts can be added, edited, archived and restored. Below 1024px it becomes a card list.
  - **Hierarchy:** an interactive tree with expand and collapse, search (which keeps the ancestors visible), descendant and account counts, health, View and Add child.
- **`/brands/[brandId]`** has breadcrumbs, an identity header, *Set as workspace* and *Edit brand*. Its tabs:
  - **Overview:** about, ancestry, sub-brands, 30-day stats (empty for new brands), upcoming and awaiting content, activity, accounts and quick actions.
  - **Social accounts:** the inventory scoped to the brand and its sub-brands.
  - **Brand kit:** logo slots (initials placeholders, no invented logos), a color palette (edit, add, remove, copy HEX), typography with a preview, guideline document references and approved imagery picked from the asset library.
  - **Content guidelines:** 12 editable sections (voice, audience, messaging pillars, approved and avoided terms, CTAs, hashtags, emoji policy, compliance, disclaimers, accessibility, platform notes, examples). They are stored as structured data for the AI Studio and composer to reuse later.
  - **Team & approvals:** assign and remove mock users, with role, responsibilities, approval authority and status. There are four approval preferences (marketing, brand representative, compliance, bypass with named users). This is configuration only; nothing is enforced yet.
  - **Settings:** name, type, parent (cycle-safe), description, website, time zone, short name, legal entity, primary contact and colors. Archive and restore run through a dependency review.
- **The Add brand wizard** has four steps: Information → Visual identity → Social accounts (skippable) → Review & create. It then opens the new profile.
- **New brands appear immediately everywhere:** the workspace selector, dashboard, composer, search, hierarchy and filters. They show empty states, never fabricated history.

### Hierarchy rules
- Each brand has a stable `id`, which is a slug that never changes after creation, plus an optional `parentId`. The only root is AMA Enterprise.
- Any depth is supported. A parent can also own accounts.
- Re-parenting is limited to brands that are not the brand itself or its descendants (`eligibleParents`). The repository rejects cycles again on save.
- A *scope* is a brand plus all of its active descendants (`scopeOf`). Totals are summed per account, so nothing is double-counted.
- Archiving is blocked when the brand has active child brands, when posts are in review, approved or scheduled, or when it is the only brand on an active or planned campaign. The root cannot be archived. Restore requires an active parent.
- Archived brands leave pickers and the composer. Their posts, accounts and analytics remain for history.

### Persistence
- Org data (brands, accounts, kits, guidelines, teams, approval preferences) is stored in `localStorage` under `social-studio:org`, as `{ version, brands, accounts, kits, guidelines, teams, approvalPrefs }`.
- On load, `migrate()` validates the shape, merges in any new seed brands and accounts, re-attaches orphans to the root and breaks cycles. Bump `version` and extend `migrate()` when the shape changes.
- Local drafts (`social-studio:drafts`) are untouched by brand edits and by **Reset demo data** (in the ⋯ menu on `/brands`, with confirmation).
- UI components never touch storage. They go through `src/lib/org/store.ts` hooks and `org.*` actions. The repository functions are pure and return `{ ok, error }`, so a server API can replace the store without UI changes.

## What works (Prompt 03: Content Studio)

`/create` (new) and `/create?draft=<id>` (edit) are one workspace: about 60% editor and 40% sticky preview and readiness on desktop, with an Editor/Preview toggle below 1024px.

- **Publish to.** Brand selector (preselected from `?brand=`, then the workspace brand), then account cards selected **by account ID**, so a brand can post to two LinkedIn pages. Each card shows identity, full handle, connection status and supported formats. Parent organizations never auto-select sub-brand accounts. Archived brands and accounts can't be chosen. Changing brand asks first and lists what will be cleared (accounts, account versions, campaign, pillar, unavailable media, planned time, review prep).
- **Master caption + account versions.** The *Master caption* tab is the default for every account. Each selected account gets its own tab (named by account when a platform repeats) that **inherits** the master until you choose *Customize for this account*. Editing the master updates every inheriting account and never touches customized ones. *Reset to master* asks for confirmation when it would discard text. Per-account format, link/CTA and media can also be overridden.
- **Toolbar.** Emoji, brand hashtags, link insert, copy, per-platform character counts (with the "see more" fold) and hashtag counts. Plain text only. *AI assist* is labeled as future functionality (Prompt 11) and generates nothing.
- **Formats.** Text, image, multiple images, video (placeholder assets only) and link. Platform support and limits live in `src/lib/content/platform-rules.ts`, marked provisional.
- **Media.** Thumbnails with add, remove, drag or arrow reorder, preview and alt text. The *Select media* dialog has search, a source filter (this brand, brand kit, parent, shared across AMA), a type filter and selection order. It only shows the brand's own assets, its brand kit, parent organizations' assets and assets shared across AMA, never another brand's. Badges show *Demo* (illustrative), *Review* (needs review) or *Approved*.
- **Previews.** Facebook, Instagram (with carousel) and LinkedIn, live as you type, switchable per account, desktop or mobile width. They show no "Sponsored" label, engagement counts, publish dates or success states, and are labeled as approximations.
- **Brand Guide.** A side sheet that reads the brand's Brand Kit and Content Guidelines: audiences, voice, pillars, preferred and avoid terms, approved messaging (empty until marketing adds some), CTAs and hashtags (insert or copy), disclaimers, sensitive topics, colors and brand imagery. Labeled illustrative.
- **Readiness.** Rule-based checks grouped as blocking, warning, recommendation and complete: brand, accounts, caption, media, character limits, formats, alt text, connection status, approvals, planned time, avoid terms, disclaimers and testimonials. Drafts are never blocked; review and scheduling are. A healthcare reminder is always shown. This is not AI review and not a compliance or HIPAA certification.
- **Internal organization.** Title, campaign, content pillar (from the brand's guidelines), objective, owner, internal tags and notes. Never shown in previews.
- **Drafts.** Autosave (debounced ~1s) with *Saving / Saved / Unsaved changes*. The first save replaces the URL with `?draft=<id>` so autosave updates the same record. Also: explicit *Save draft*, duplicate, delete with confirmation, a leave-page warning while a save is pending, and last-saved time. Drafts appear under **Content** with brand, accounts, review and planned chips. Drafts whose brand or accounts no longer exist are kept, flagged and recoverable, never reassigned or deleted.
- **Review and schedule prep.** *Submit for review* summarizes the post, required reviewers (from the brand's approval preferences and team), open issues and an optional note, and saves that preparation with the draft. Nobody is notified (Prompt 06). *Schedule* saves a planned date, time and time zone (default: the brand's) with a Central-time equivalent. It is a planned time, not a publishing job (Prompts 04–06).

### Content model
- **`ContentItem`** (master record, `schemaVersion: 2`): brand, internal title, master caption, master media (`{assetId, alt?}`), format, link and CTA, campaign, pillar, objective, tags, notes, creator and owner, status, `planned`, `review`, `accountIds`, and `variants`.
- **`ContentVariant`** (one per selected account): `accountId`, `platform`, `captionMode` and `mediaMode` (`inherit` | `custom`), the custom caption and media, an optional format and link override, and a `publishing` placeholder (`not_planned` | `planned`) for future jobs.
- Inheritance is resolved when read (`effectiveFor`), so the master can never overwrite a customized variant.
- All operations are pure functions in `src/lib/content/model.ts` and are unit-tested. UI components call them through `update()`.

### Content persistence and migration
- Stored in `localStorage` under `social-studio:drafts` as `{ version: 2, items }`, behind `src/lib/content/store.ts` (`useContentItems`, `contentStore.save/remove/duplicate`). Saves upsert by ID.
- Older drafts (a v1 `Post[]` with one copied caption per channel) are migrated on first read. A copy of the original is kept under `social-studio:drafts:v1-backup`. Captions that differed from the first channel become customized variants.
- **Reset demo data** never deletes drafts. If drafts use a brand or account you created, the reset dialog says how many and they stay flagged in Content.

### Brands & Accounts refinements (Phase 02 follow-up)
- Directory metrics state that totals exclude the AMA Enterprise workspace and archived records, reconcile *connected / need attention / not connected*, and wrap on small screens. Brand cards separate direct accounts from accounts including sub-brands.
- New health state **Partially connected**: nothing needs attention, but some accounts are not connected yet.
- Accounts show platform capabilities separately from what's available now (*Unavailable until connected*). Disconnected accounts show *Sync paused*. Full handles are available via tooltip and *Copy handle*.
- Default guidelines are profile-based (corporate, practices, LTC, post-acute, hospital, patient-facing). Post-Acute Medical Services speaks to SNF operators and clinicians, not patients. "Walk-ins welcome" was removed. Approved messaging starts empty instead of inventing claims. "Approved Imagery" is now **Brand imagery**, with each image's review status shown.

## Demo data

- The brand structure mirrors the AMA corporate site. AMA Enterprise contains AMA Corporate, AMA Practices (practice networks with individual practices, plus Missouri Valley RMC as a hospital), AMA LTC, and Post-Acute Medical Services.
- **The demo clock is fixed** at 15 Dec 2026, 9:00 AM Central (`src/data/demo-clock.ts`), so dates and charts are stable.
- **Analytics are generated deterministically** from a seeded PRNG (`src/data/analytics.ts`), so the same brand and range always shows the same numbers.
- **All 22 accounts are illustrative** (`isDemo: true`). They include one account in each problem state (needs reconnection, error, disconnected, not connected) and a Google Business Profile listing, so every state can be designed for. Only connected accounts have analytics history.
- AMA Corporate has two LinkedIn pages (the company page and *AMA Careers*) to demonstrate multiple accounts on one platform.
- Assets carry a review status (illustrative, needs review, approved) and a visibility (brand only or shared across AMA). Two video **placeholders** exist; there is no real video.
- The dashboard's *audience* is aggregate followers across accounts, not unique people.
- **Photos are AI-generated placeholders.** No real patients, providers or credentials appear anywhere.

## Known limitations

- No authentication, roles or permissions enforcement; the current user is always Remi Taylor.
- No backend. Drafts and brand data live in `localStorage` per browser, so changes are not shared between users or devices.
- Account records are illustrative. There is no OAuth, and no tokens or credentials are requested or stored. Google Business Profile, YouTube, TikTok and X exist in the data model, but publishing to them is not wired in.
- Brand kit logos are initials placeholders until file uploads arrive with the Asset Library (Prompt 07).
- Team assignments and approval preferences are saved but not enforced until Approvals (Prompt 06) and Settings & Permissions (Prompt 12).
- No platform APIs: publishing, scheduling, inbox sync and analytics ingestion are simulated or disabled.
- Content Studio saves drafts in this browser only. Review preparation and planned times are saved with the draft; nobody is notified and nothing is queued or published.
- Platform limits are provisional and need confirming against current platform documentation before production.
- Previews approximate each network's layout; they are not pixel-exact.
- No uploads, no image or video editing, no link-preview fetching and no AI generation.

## Future integrations (for developers)

| Capability | Likely approach |
| --- | --- |
| Auth & SSO | Microsoft Entra ID (AMA's identity provider) via Auth.js or Clerk |
| Brands & accounts API | REST/route handlers mirroring `src/lib/org/repository.ts` (create/update/archive/restore with the same validation); unique slug IDs; parent FK + cycle check; soft-delete via `status`/`archivedAt` |
| Account connections | Per-platform OAuth (Meta, LinkedIn, Google Business Profile, YouTube, TikTok, X); encrypted token storage; a token-refresh job that sets `needs_reconnect`/`error` |
| Database | Postgres (e.g. Neon via the Vercel Marketplace) behind a typed data layer that matches `src/types` |
| Content API | Route handlers mirroring `src/lib/content/model.ts`: `content_items` plus `content_variants` (FK to item and account), optimistic concurrency on `updatedAt`, and server-side readiness checks reusing `validation.ts` |
| Social publishing | Meta Graph API (Facebook Pages, Instagram Business) and the LinkedIn Marketing API, with a durable job queue for scheduled posts |
| Media | Object storage (e.g. Vercel Blob) with approval and consent metadata |
| Analytics | Nightly ingestion jobs per account → daily stats table shaped like `DailyStat` |

The mock modules in `src/data` and the selectors in `src/lib/analytics.ts` are the seams where real data sources plug in.

## Roadmap

01 Foundation & Dashboard, 02 Brands & Accounts, 03 Content Studio (done), then:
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
