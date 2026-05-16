# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.
This project is a full-stack affiliate platform (FortuneX / Glamour) with user registration, payment tracking, email automation, and an admin dashboard.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM (`affiliate_users` table)
- **Email**: Resend API
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **Build**: esbuild (CJS bundle)

## Affiliate Platform Features

### Backend (artifacts/api-server)
- `POST /api/users/register` — Register user, send welcome email + admin alert via Resend
- `POST /api/users/submit-receipt` — User submits payment receipt (base64 image/PDF), alerts admin
- `POST /api/users/login` — Authenticate user (bcrypt), returns user status for routing
- `GET /api/users/status/:email` — Check payment status
- `GET /api/admin/users` — List all users (supports ?status=, ?country=, ?search= filters)
- `GET /api/admin/users/countries` — Distinct country list
- `PATCH /api/admin/users/:id/status` — Toggle Pending/Paid (auto-generates UserKey + sends email)
- `PATCH /api/admin/users/:id/review` — Accept (activate + UserKey email) or Reject (rejection email) receipt
- `DELETE /api/admin/users/:id` — Delete user
- `POST /api/admin/email/send` — Bulk email campaign (all/pending/paid, templates or custom HTML)

### Bank Transfer Details
- Bank: Sterling Bank
- Account Number: 8810780504
- Account Name: Glamour Fee FLW

### Frontend (artifacts/fortunex)
- `/` — Landing page
- `/register` — Multi-step registration form (details → bank transfer → success)
- `/admin` — Admin dashboard (login with ADMIN_SECRET)

### Required Environment Secrets
- `RESEND_API_KEY` — Resend email API key
- `FROM_EMAIL` — Verified sender email in Resend
- `ADMIN_EMAIL` — Admin notification recipient
- `ADMIN_SECRET` — Admin dashboard password
- `DATABASE_URL` — PostgreSQL connection (auto-provisioned)
- `MONGODB_URI` — MongoDB Atlas connection string (optional; enables real-time sync to MongoDB)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
