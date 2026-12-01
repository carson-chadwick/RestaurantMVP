# Dining Plus

Dining+ is a local discovery and reputation platform for independent restaurants. Owners create practical public listings; customers publish one anonymous review per restaurant and earn 10 points per active review.

The application is a single Next.js 16 project using TypeScript, React, Tailwind CSS, Supabase Auth/PostgreSQL, and Vercel. Account roles are limited to customers and restaurant owners.

Production deploys only from `main` and uses the hosted Supabase project named `MVP`. The paused `MVP_Staging` project is retained only as a fallback and is not part of the active workflow.

## Local development

Requirements: Node.js 22 and npm 10 or newer.

```bash
npm ci
npm run dev
```

Copy `.env.example` to `.env.local` and set the Supabase URL and publishable key. Never add a service-role key or database password to the application environment.

## Verification

```bash
npm run ci
```

Database changes require version-controlled migrations. Before applying them, run:

```bash
npm run db:migrations
npm run db:lint
npm run db:push:dry-run
```

Confirm the CLI is linked to production project `glubzzxjdljwbzpoytlm` before any database command. Apply reviewed migrations with `npm run db:push`; do not copy schemas manually through the Dashboard.

The `20261130000000_small_business_discovery_pivot.sql` migration intentionally deletes every existing Auth account and application record. Confirm the linked project before applying it. Do not run a linked reset or repair migration history.

## Demo data

After applying the pivot migration, `npm run demo:seed` creates clearly labeled, unaffiliated demo listings for Río Sonora, Lomito’s, and Sushi Up plus fictional owners, customers, and reviews. It uses normal signup, RLS, and review functions without a service-role key. Run it twice to verify idempotency.

The ignored `.env.demo.local` stores the generated shared demo password. Demo emails use `demo.owner.<key>@example.com` and `demo.customer.<key>@example.com`.

## Product boundaries

The MVP does not include employees, staff-recorded visits, customer reputation, payments, coupons, point redemption, responses, moderation tooling, images, or menus. See [ROADMAP.md](ROADMAP.md) and [docs/architecture.md](docs/architecture.md).
