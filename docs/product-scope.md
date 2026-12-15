# Product scope: Social Studio

## Purpose
Social Studio is AMA's internal platform for managing social media across many brands. It replaces scattered spreadsheets, shared drives and per-network logins with one workspace. The marketing team uses it to plan content, collaborate and get approvals, publish to Facebook, Instagram and LinkedIn, respond to the community and report results.

## Users
| Persona | Needs |
| --- | --- |
| Marketing lead (admin) | Enterprise-wide view, approvals oversight, reporting to leadership |
| Content creator / editor | Fast composing, approved media, channel previews, scheduling |
| Approver / compliance | Clear review queue, comments, audit trail; healthcare-specific checks (no PHI, consent on file) |
| Brand / facility contributor | Limited access to their own brand(s) |
| Viewer | Read-only analytics |

## Brand model
The structure mirrors the AMA corporate site. It is configurable in the app (Brands & Accounts).

- **AMA Enterprise** (root; holding company: American Medical Administrators, Inc.)
  - AMA Corporate
  - AMA Practices (AMA Practice Management Company)
    - Southern Primary Care (AMGA): Southern Primary Care Macon
    - St. Louis Area (AMMO)
    - Southeast Missouri (AMMO): McPherson Medical and Diagnostic
    - Missouri Valley Regional Medical Center (hospital)
    - AMA Ohio (AMOH): Willard Medical & Diagnostic
  - AMA LTC (AMA LTC Management Company)
  - Post-Acute Medical Services

**Brand types:** enterprise, parent organization, subsidiary, brand, practice network, individual practice, hospital, location.

**Rules:**
- Stable slug IDs, any depth, and no cycles or orphans.
- Every brand is active or archived; archiving is soft and keeps history.
- Any brand, including a parent, may own social accounts.
- Choosing a brand in the workspace selector includes all its active descendants, and each account is counted once.

**Account relationships:**
- A **SocialAccount** belongs to exactly one brand and has:
  - a platform (Facebook, Instagram, LinkedIn, Google Business Profile, YouTube, TikTok or X);
  - an account type and a connection status;
  - a last sync time;
  - capabilities derived from the platform.
- Only connected accounts on publishable platforms (currently Facebook, Instagram and LinkedIn) can be chosen in the composer.

**Brand context** (stored per brand, for reuse by the composer, AI Studio and approvals):
- **BrandKit:** logos, colors, typography, documents and imagery.
- **ContentGuidelines:** 12 sections.
- **BrandTeamMember[]**
- **ApprovalPreferences**

## Core objects
- **Brand**, **BrandKit**, **ContentGuidelines**, **BrandTeamMember**, **ApprovalPreferences**
- **SocialAccount**
- **User**
- **ContentItem** (Content Studio's master record) with one **ContentVariant** per selected social account (inherit or customize caption, media, format and link). See the README's *Content model* section.
- **Post**: status lifecycle Draft → In Review → (Changes Requested) → Approved → Scheduled → Publishing → Published / Failed → Archived, with one **ChannelVariant** per network.
- **Campaign**
- **Asset**
- **Approval**
- **Notification**
- **AnalyticsMetric** / daily stats

See `src/types/index.ts`.

## In scope for the prototype
Clickable, realistic workflows on mock data for every module in the roadmap, built as if real auth, a database and platform APIs exist.

## Out of scope (for now)
- Real social account connections and publishing
- A database or persistence beyond localStorage. The org data layer (`src/lib/org`) is shaped so it can be swapped for an API.
- Authentication and permission enforcement
- Paid third-party integrations

## Content Studio decisions (Prompt 03)
- Content is written once (master) and adapted per **account**, not per platform, because one brand can have several accounts on the same network.
- Readiness checks are deterministic rules from the brand's guidelines and provisional platform limits. They inform and can block review or scheduling, but they never claim compliance approval.
- "Schedule" saves a planned time only. Publishing jobs, the calendar and approvals arrive in Prompts 04–06.

## Healthcare guardrails (to carry through every phase)
- No protected health information in posts, comments or assets.
- Patient and resident photos require documented consent; assets carry approval status.
- Clinical claims route to a compliance approver.
- Inbox replies never discuss individual care. Escalate those privately.

## Roadmap
| # | Module | Outcome |
| --- | --- | --- |
| 01 | Foundation & Dashboard ✓ | App shell, design system, shared data, overview dashboard, basic composer |
| 02 | Brands & Accounts ✓ | Configurable hierarchy, brand profiles, brand kits, content guidelines, team & approval preferences, account inventory, add-brand wizard |
| 03 | Content Studio ✓ | Master caption with per-account versions, media, live previews, Brand Guide, readiness, autosaved drafts, review and schedule prep |
| 04 | Content Calendar | Month, week and list views, drag-to-reschedule |
| 05 | Content Management | Drafts, queue, history, filters, lifecycle |
| 06 | Approvals & Collaboration | Review queues, comments, revisions |
| 07 | Asset Library | Gallery, folders, tags, uploads, approvals |
| 08 | Campaign Management | Plans, objectives, linked posts, results |
| 09 | Analytics & Reporting | Enterprise, brand, channel and post analytics; exports |
| 10 | Social Inbox | Unified engagement, assignments |
| 11 | AI Studio | Brand-aware writing and ideation |
| 12 | Settings & Permissions | Roles, access, preferences |
| 13 | QA & Developer Handoff | Acceptance criteria, integration documentation |
