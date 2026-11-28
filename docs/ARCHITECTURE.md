# AFRINOVERA Technologies — System Architecture & Module Documentation

**Company:** AFRINOVERA Technologies  
**Tagline:** *Innovation Beyond Boundaries.*  
**Official Brand Statement:** *Building intelligent solutions. Creating global opportunities. Shaping the future through technology.*

---

## 1. Platform Overview

The AFRINOVERA Technologies web platform is a modular, production-oriented corporate technology services application organized into three integrated environments served from a unified React + TypeScript + Express architecture:

1. **Public Corporate Website (`/`, `/company`, `/services`, `/industries`, `/portfolio`, `/process`, `/resources`, `/business`, `/partnerships`, `/careers`, `/contact`, `/quote`, `/consultation`, `/privacy-policy`, `/terms-of-service`, `/privacy-requests`)**  
   Presents AFRINOVERA's service catalog, 10 target industry profiles, 8-step delivery methodology, transparent `DEMONSTRATION` / `CONCEPT` showcases, knowledge center articles & FAQs, career vacancies, partnership proposals, and validated intake forms with unique reference tracking numbers (`AFR-INQ-*`, `AFR-REQ-*`, `AFR-CON-*`, `AFR-APP-*`, `AFR-PTR-*`, `AFR-DSR-*`).

2. **Client Portal (`/client`, legacy `/portal` redirects to `/client`)**  
   Role-protected workspace for registered clients (`CLIENT` role) to verify email addresses, track submitted quotation requests, review/accept/request-revisions on issued quotations, download quotation HTML summaries and authorized project deliverables, track 11-stage project lifecycles and milestones, exchange project messages, manage support tickets, and configure profile & MFA preferences.

3. **Administration Console (`/admin`)**  
   Permission-gated operational console for AFRINOVERA staff and leadership (`SUPER_ADMIN` through `CONTENT_EDITOR`) featuring 8 modules:
   - Overview & Real-Record Analytics (service demand, country breakdown, quotation conversion rate, security/audit log filtering)
   - CRM, Leads & Consultation Bookings
   - Quotations Builder & PDF/HTML Export
   - Projects, Milestones, Deliverables & Showcase Publishing Guards
   - Support Ticket Desk
   - CMS, SEO Overrides, Knowledge Center & FAQ Management
   - Careers & Strategic Partnerships Review
   - Team RBAC Management, Privacy / Data Subject Requests, Settings & Transactional Email Logs

---

## 2. Folder Structure & Separation of Concerns

```text
/
├── server.ts                       # Express entrypoint, security headers, SEO robots/sitemap, Vite/static serving
├── server/
│   ├── security.ts                 # scrypt hashing, timingSafeEqual checks, HMAC-SHA256 tokens, RBAC & rate limiting
│   ├── store.ts                    # Persistent JSON repository (data/afrinovera-store.json), schemas, ROLE_PERMISSIONS & seed data
│   ├── shared.ts                   # Zod validation middleware, visibility rules, permission resolver, limiters
│   └── routes/
│       ├── publicRoutes.ts         # /api/v1 & /api/public catalog + validated public intake endpoints
│       ├── authRoutes.ts           # /api/v1/auth & /api/auth login, registration, first-run admin claim, email verify, password reset
│       ├── clientRoutes.ts         # /api/v1/client & /api/portal isolated client dashboard, quotes, projects, docs, tickets
│       └── adminRoutes.ts          # /api/v1/admin & /api/admin RBAC-protected CRM, projects, CMS, recruitment & settings APIs
├── src/
│   ├── DesignSystem.ts             # Centralized colors, typography, spacing, layout tokens
│   ├── index.css                   # Tailwind CSS v4 entry + design system tokens
│   ├── types.ts                    # Shared TypeScript interfaces mirroring backend models
│   ├── context/AuthContext.tsx     # Session token & authenticated user state
│   ├── routes/RouteGuards.tsx      # ClientPortalGuard & AdminConsoleGuard
│   ├── lib/
│   │   ├── countries.ts            # International country & dialing code helpers + common timezones
│   │   ├── searchIndex.ts          # Navbar instant cross-platform search across services, industries, articles, showcases & routes
│   │   └── seo.ts                  # Route title/meta/OpenGraph & Schema.org JSON-LD helper (<SeoHead />)
│   ├── i18n/translations.ts        # English, Afaan Oromo & Amharic UI localization dictionaries
│   ├── components/
│   │   ├── Navbar.tsx              # Responsive brand header, global search modal/popover, locale switcher, portal CTA
│   │   └── Footer.tsx              # Global navigation columns, official email channels, legal & privacy notice
│   └── pages/                      # Modular public, portal, auth, legal, and admin views
└── docs/
    └── ARCHITECTURE.md             # System architecture, RBAC matrix & API documentation
```

---

## 3. Authentication & Role-Based Access Control (RBAC)

- **Password Security:** Passwords are salted with 16 random bytes and hashed using `crypto.scryptSync` (64-byte derived key), verified via constant-time `crypto.timingSafeEqual`.
- **Session Tokens:** Stateless HMAC-SHA256 signed base64url tokens with 24-hour expiration, verified on every authenticated request via `authenticate` middleware.
- **First-Run Administrator Setup:** Supports either `ADMIN_PASSCODE` environment secret verification or one-time first-run Super Admin claim (`/api/v1/auth/admin-claim`), preventing hardcoded default credentials in source code.
- **Role & Permission Matrix (`server/store.ts`):**

| Role | Primary Scope | Key Permissions |
| :--- | :--- | :--- |
| `SUPER_ADMIN` | Full platform control | `*` (wildcard across all resources, users & settings) |
| `CEO_EXECUTIVE` | Executive visibility | `analytics:read`, `clients:read`, `inquiries:read`, `requests:read`, `quotations:read`, `projects:read_all`, `support:read`, `recruitment:read`, `partnerships:read`, `audit:read` |
| `OPERATIONS_MANAGER` | Operational delivery & CRM | All read/manage permissions except global system `settings:manage` |
| `ADMIN` | Operational + Settings admin | Operations permissions + `settings:manage` |
| `PROJECT_MANAGER` | Project delivery & quotes | `requests:read`, `requests:manage`, `quotations:read`, `projects:read_all`, `projects:manage`, `appointments:manage`, `support:read` |
| `SALES_BD` | Leads, quotes & partners | `clients:*`, `inquiries:*`, `requests:*`, `quotations:*`, `appointments:manage`, `partnerships:*` |
| `TECHNICAL_STAFF` | Engineering & L2 support | `projects:read_all`, `projects:manage`, `support:read`, `support:manage` |
| `DEVELOPER` | Read-only engineering view | `projects:read_all`, `support:read` |
| `SUPPORT_STAFF` / `SUPPORT` | Customer support desk | `inquiries:read`, `inquiries:manage`, `support:read`, `support:manage` |
| `CONTENT_EDITOR` | Public website & CMS | `cms:manage`, `services:manage`, `portfolio:manage` |
| `CLIENT` | Isolated Client Portal (`/client`) | Strict ownership-enforced access to own requests, quotations, projects, documents & tickets |

---

## 4. Versioned REST API Surface (`/api/v1`)

All modular routers are mounted under `/api/v1/*` (with backward-compatible aliases under `/api/public`, `/api/auth`, `/api/portal`, and `/api/admin`).

### Public & SEO (`/api/v1` + root SEO)
- `GET /robots.txt`, `GET /sitemap.xml` — Dynamic crawler directives and XML sitemap across published services, industries, and Knowledge Center articles.
- `GET /api/v1/health` — Service liveness probe.
- `GET /api/v1/bootstrap` — Initial payload of settings, published services, 10 industries, featured showcases, latest articles, FAQs, and open vacancies.
- `GET /api/v1/services`, `GET /api/v1/services/:slug` — Service catalog & details with `typicalUseCases` and `relatedSlugs`.
- `GET /api/v1/industries`, `GET /api/v1/industries/:slug` — Industry capability profiles.
- `GET /api/v1/portfolio` — Public showcases (`DEMONSTRATION`, `CONCEPT`, or `CLIENT_PROJECT` with verified `clientDisplayConsent`).
- `GET /api/v1/insights`, `GET /api/v1/insights/:slug` (aliases `/articles`) — Published/scheduled articles.
- `GET /api/v1/faqs`, `GET /api/v1/vacancies` — Knowledge center FAQs & open positions.
- `POST /api/v1/quote-requests` — Validated quote intake (`consentAccepted` required; `securityAuthorizationConfirmed` mandatory for `cybersecurity-solutions`).
- `POST /api/v1/contact` (alias `/inquiries`), `POST /api/v1/appointments` (alias `/consultations`), `POST /api/v1/job-applications`, `POST /api/v1/partnership-applications`, `POST /api/v1/privacy-requests` — Rate-limited, Zod-validated public submissions.

### Authentication (`/api/v1/auth`)
- `GET /admin-status`, `POST /admin-claim`, `POST /admin-login`
- `POST /register`, `POST /login`, `POST /logout`, `GET /me`
- `POST /verify-email`, `POST /resend-verification`, `POST /forgot-password`, `POST /reset-password`

### Client Portal (`/api/v1/client`, Bearer auth required)
- `GET /dashboard` — Aggregated client-scoped requests, issued quotations (`DRAFT` & `QUOTATION_PREPARED` withheld, `internalNotes` stripped), assigned projects (`isInternalNote` messages stripped), documents, consultations, support tickets, notifications, and activity timeline.
- `PATCH /profile`, `PATCH /notifications/read`, `PATCH /requests/:id/cancel`
- `POST /quotations/:id/respond`, `GET /quotations/:id/document`
- `POST /projects/:id/messages`, `GET /documents/:projectId/:fileId/download`
- `POST /tickets`, `POST /tickets/:id/messages`

### Administration (`/api/v1/admin`, Bearer auth + permission guards)
- `GET /overview` (alias `/dashboard`), `GET /leads`, `GET /customers`, `GET /projects`, `GET /quotations`, `GET /users`
- `PATCH /inquiries/:id/status`, `PATCH /consultations/:id`, `PATCH /requests/:id/status`
- `POST /quotations`, `PATCH /quotations/:id`
- `POST /projects`, `PATCH /projects/:id/status`, `POST /projects/:id/milestones`, `PATCH /projects/:id/milestones/:milestoneId`, `POST /projects/:id/files`, `PATCH /projects/:id/portfolio`
- `POST /support/:id/reply`
- `POST /cms/blog-posts`, `PATCH /cms/blog-posts/:id`, `POST /cms/faqs`
- `POST /recruitment/vacancies`, `PATCH /recruitment/applications/:id`, `PATCH /partnerships/:id`
- `POST /users`, `PATCH /users/:id`
- `PATCH /privacy-requests/:id`, `PATCH /settings`

---

## 5. Security, Integrity & Truthfulness Controls

1. **Cross-Tenant Isolation & Hidden Staff Notes:** Client endpoints enforce strict `userId` / email ownership checks and strip `internalNotes` and `isInternalNote` entries server-side prior to serialization.
2. **Cybersecurity Assessment Authorization Gate:** Quote submissions targeting `cybersecurity-solutions` are rejected (`HTTP 400`) unless the requester explicitly confirms system/network owner authorization.
3. **Portfolio Truthfulness Guard:** Public showcases must be explicitly classified (`DEMONSTRATION`, `CONCEPT`, or `CLIENT_PROJECT`), and admin requests to publish a `CLIENT_PROJECT` publicly without `clientDisplayConsent: true` are rejected (`HTTP 400`).
4. **Input Validation & Rate Limiting:** Every write route runs through Zod schemas (`validateBody`) and sliding-window rate limiters (`authLimiter`, `publicFormLimiter`), while invalid JSON and unknown `/api/*` paths return structured JSON errors.
