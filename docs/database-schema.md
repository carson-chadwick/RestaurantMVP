# Database Schema

Supabase Auth owns credentials and sessions. A destructive pivot migration resets existing Auth and application data before creating this model.

| Entity | Purpose |
| --- | --- |
| `account_roles` | One exclusive `customer` or `restaurant_owner` role per Auth user. |
| `customer_profiles` | Customer first and last name. |
| `owner_profiles` | Restaurant-owner first and last name. |
| `restaurants` | One owner-managed restaurant with name and optional address, phone, description, and weekly hours. |
| `restaurant_reviews` | Standalone customer review with stars, optional text, and timestamps. |

## Constraints and access

- Each owner has one restaurant; each customer has at most one review per restaurant.
- Stars are integers from 1 through 5. Review text is trimmed and at most 1,000 characters.
- Customer and owner profile updates are self-only. Restaurant updates require matching ownership.
- Review tables are not directly exposed. Trusted functions validate the customer role and record ownership.
- Public discovery functions expose only safe restaurant fields, aggregates, and anonymous review fields.
- Points and badges are derived from the active review count and are not stored balances.
