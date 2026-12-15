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
The structure mirrors the AMA corporate site:

- **AMA Enterprise** (all brands)
  - AMA Corporate
  - AMA Practices
    - Southern Primary Care
    - St. Louis Area
    - Southeast Missouri
    - Missouri Valley RMC
    - AMA Ohio
  - AMA LTC
  - Post-Acute Medical Services

A brand owns its social accounts, assets and brand kit. Choosing a parent brand in the workspace selector includes all of its descendants.

## Core objects
- **Brand**
- **SocialAccount**
- **User**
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
- A database or persistence beyond localStorage
- Authentication and permission enforcement
- Paid third-party integrations

## Healthcare guardrails (to carry through every phase)
- No protected health information in posts, comments or assets.
- Patient and resident photos require documented consent; assets carry approval status.
- Clinical claims route to a compliance approver.
- Inbox replies never discuss individual care. Escalate those privately.

## Roadmap
| # | Module | Outcome |
| --- | --- | --- |
| 01 | Foundation & Dashboard | App shell, design system, shared data, overview dashboard, basic composer |
| 02 | Brands & Accounts | Brand profiles, brand kits, account connections, workspace management |
| 03 | Content Studio | Full composer with per-channel captions, previews and media |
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
