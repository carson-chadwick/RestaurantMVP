# Architecture

## Overview

Dining+ remains one Next.js application deployed to Vercel with TypeScript, React, Tailwind CSS, Supabase Auth, and PostgreSQL. Do not add services or infrastructure without demonstrated need.

```text
Browser → Next.js UI/server actions → Supabase Auth + PostgreSQL
```

## Application structure

- `src/app` owns routes and route composition.
- `src/features/auth` owns two-role authentication and trusted guards.
- `src/features/restaurants` owns public discovery and owner-managed profiles.
- `src/features/reviews` owns standalone review validation, actions, data, and customer UI.
- `src/features/customers` owns customer navigation and progress presentation.
- `src/lib` owns shared Supabase infrastructure.

## Authorization and data flow

Supabase Auth creates either a customer profile or an owner profile plus restaurant through a database trigger. Protected layouts verify the trusted role server-side. Server actions repeat role checks, while RLS, grants, constraints, and security-definer functions remain the final boundary.

Public directory and profile pages call narrow read-only functions. A signed-in customer reviews directly from a restaurant profile. Trusted review functions validate the role, one-review constraint, star range, text length, and record ownership. Public review functions omit customer and Auth identifiers. Points are calculated as active review count multiplied by ten.

Owners update only their own restaurant using column-limited grants and RLS. They see public reputation aggregates but never reviewer identities.

## Deployment safety

Production deploys only from `main` and uses the hosted `MVP` Supabase project. Local development targets that same project, so database and Auth operations affect production. `MVP_Staging` remains paused as a fallback but is not part of the deployment workflow.

Migrations remain version controlled. The pivot migration intentionally deletes all existing Auth and application data and must be backed up, dry-run, and reviewed before applying. A linked reset must never be run against production.

## Testing

Current verification uses formatting, lint, type checking, remaining relevant tests, a production build, database lint/dry-run, seed idempotency, and a focused manual smoke pass. Broader automated coverage for the pivot is deferred by product decision.
