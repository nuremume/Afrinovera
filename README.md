# AFRINOVERA Technologies — Corporate Website, Client Portal & Admin System

**AFRINOVERA Technologies** — *Innovation Beyond Boundaries.*  
*Building intelligent solutions. Creating global opportunities. Shaping the future through technology.*

## Overview

Full-stack TypeScript web platform built with React, Vite, Tailwind CSS, Express.js, and Zod validation, featuring:

- **Public Corporate Website**: Services, 10 Industry Capability Pages, 8-Step Delivery Process, Demonstration & Concept Showcases, Knowledge Center & FAQs, Careers, Partnerships, Contact, Consultation Booking, Quote Intake, and Privacy Rights Portal.
- **Client Portal (`/client`)**: Authenticated workspace for clients to track service requests, review and respond to quotations, download authorized quotation summaries and project files, monitor milestones, message delivery teams, open support tickets, and manage profile/MFA preferences.
- **Administration Console (`/admin`)**: Multi-role RBAC console (`SUPER_ADMIN` through `CONTENT_EDITOR`) for CRM, quotations, project delivery, support desk, CMS/SEO, recruitment, partnerships, privacy DSRs, team access, and security audit logs.

## Scripts

```bash
npm install          # Install dependencies
npm run dev          # Start Express + Vite dev server on port 3000
npm run lint         # Run TypeScript type check (tsc --noEmit)
npm run build        # Build production Vite bundle (dist/)
npm start            # Start server in production mode (NODE_ENV=production)
```

## Environment Variables

See `.env.example` for supported variables:
- `ADMIN_PASSCODE` *(optional)* — Server-side administrator passcode override. When unset, the first administrator claims credentials via the first-run setup flow at `/admin`.
- `SESSION_SECRET` *(recommended in production)* — Secret used to sign HMAC-SHA256 session tokens.
- `PORT` *(default `3000`)* — Server listening port.

## Documentation

See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) for the complete system architecture, module breakdown, RBAC permission matrix, `/api/v1/*` REST API specification, and security controls.
