# Product Requirements

## Product and audience

Dining+ is a local restaurant discovery and reputation web app for independent restaurant owners and diners. It is especially useful as a practical public listing for restaurants without a dedicated website.

## Customer experience

1. A customer signs up with name, email, and password. No restaurant identity-sharing acknowledgement is required.
2. Anyone can browse and search restaurant listings, view practical business details, and read anonymous reviews.
3. A signed-in customer may publish one 1–5 star review per restaurant with optional trimmed text up to 1,000 characters.
4. Customers may edit or delete their own reviews. Reviews never expose customer identity publicly.
5. Each active review contributes 10 derived points. Editing adds no points and deletion removes the review's points.
6. Badges are earned at 1, 5, 10, and 25 active reviews.

## Restaurant-owner experience

1. An owner creates one dedicated owner account and one restaurant listing.
2. The owner manages the restaurant name, description, address, phone, and one local-time opening interval per weekday.
3. The owner sees the same public aggregate customers see and can open the public listing from the portal.
4. Owners cannot see reviewer identity or customer account data.

## Review and privacy rules

- Reviews are open to signed-in customers and are not visit-verified.
- A unique customer/restaurant constraint enforces one active review per restaurant.
- Restaurant averages, counts, stars, review text, and dates are public; reviewer identity is omitted.
- Review creation, editing, and deletion require server authorization and database enforcement.
- Account roles are mutually exclusive: `customer` or `restaurant_owner`.

## MVP boundaries

There are no employee accounts, visits, customer ratings, restaurant claims, payments, POS integrations, restaurant responses, moderation tools, images, menus, cuisine filters, coupons, point spending, or redemption. Rewards are a future validation phase.
