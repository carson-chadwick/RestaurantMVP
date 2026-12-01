# Roadmap

## Product Goal

Dining+ helps independent restaurants build local recognition and gives diners a simple way to discover and support neighborhood businesses. Restaurants receive practical public listings and anonymous customer reviews. Customers earn points for active reviews.

## Current MVP

- Customer and restaurant-owner accounts
- Owner-managed restaurant name, description, address, phone, and weekly hours
- Public restaurant directory and profiles
- One anonymous 1–5 star review per customer per restaurant, with optional text
- Customer review editing and deletion
- Public restaurant averages, counts, and review feed
- Ten derived points per active review and badges at 1, 5, 10, and 25 reviews

The MVP excludes employee accounts, customer ratings, recorded visits, payments, restaurant responses, moderation tooling, images, menus, coupons, and point redemption.

## Development Roadmap

### Phases 0–7 — Superseded foundation

The original two-sided reputation MVP was designed and implemented through its initial feedback revision. Its visit, employee, and customer-rating model was retired after market feedback.

### Phase 8 — Small-Business Discovery Pivot

- [x] Define the independent-restaurant positioning and simplified roles.
- [x] Replace visit-based ratings with direct standalone restaurant reviews.
- [x] Remove employee, visit, customer-search, and customer-reputation features.
- [x] Preserve derived points and badges.
- [x] Redesign the product around a friendly neighborhood visual system.
- [x] Seed clearly disclosed Provo–Orem demo listings.
- [x] Apply the destructive reset migration to the linked Supabase project.
- [ ] Run release validation and deploy the pivot.

### Next Validation — Rewards

Validate whether customers and restaurants value a shared local rewards network before implementing coupon creation, balances, redemption, expiration, or fraud controls.

## Current Status

**Phase:** 8 — Small-Business Discovery Pivot

**Status:** Production database reset and demo seeding complete; deployment verification pending

**Next Goal:** Deploy `main`, complete the production smoke check, and confirm healthy runtime logs.
