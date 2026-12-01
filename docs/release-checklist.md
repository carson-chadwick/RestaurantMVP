# MVP Release Checklist

## Automated gates

- Review the destructive pivot migration and confirm the linked project target.
- Confirm the CLI and runtime environment both target production project `glubzzxjdljwbzpoytlm`; the paused staging project must remain untouched.
- Create a recoverable production backup outside the repository.
- Run `npm run db:migrations`, `npm run db:lint`, and `npm run db:push:dry-run`.
- Run formatting, lint, type checking, remaining tests, build, audit, and `git diff --check`.
- After the migration is applied, run `npm run demo:seed` twice and confirm the second run creates zero reviews.

## Smoke pass

- Verify `/`, `/privacy`, `/restaurants`, and restaurant profiles at mobile, tablet, and desktop widths.
- Confirm anonymous visitors can browse but cannot review.
- Confirm a customer can sign up, create one review, see 10 points, edit without gaining points, and delete to remove the points.
- Confirm a second review for the same restaurant is rejected.
- Confirm an owner can sign up, edit only their restaurant, view its public listing, and never see reviewer identities.
- Confirm deleted employee and visit routes return not found.
- Check runtime logs and the browser console for unexpected errors.

## Deployment

Apply the reviewed migration directly to production, seed it, and push `main` immediately afterward. Verify the Vercel deployment at `https://dining-plus.vercel.app`, repeat the critical smoke paths, and then mark Phase 8 complete.
