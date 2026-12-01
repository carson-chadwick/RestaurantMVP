import Link from "next/link";
import { CustomerReviewEditor } from "@/features/reviews/components";
import {
  loadCustomerContributionCount,
  loadCustomerReviews,
} from "@/features/reviews/data";

const BADGES = [
  { count: 1, name: "First Taste" },
  { count: 5, name: "Table Scout" },
  { count: 10, name: "Dining Guide" },
  { count: 25, name: "Local Expert" },
] as const;

export default async function CustomerActivityPage() {
  let reviews = null;
  let contributionCount = null;
  try {
    [reviews, contributionCount] = await Promise.all([
      loadCustomerReviews(),
      loadCustomerContributionCount(),
    ]);
  } catch {}
  return (
    <main className="min-h-screen">
      <div className="ui-container max-w-5xl">
        <section className="py-14 sm:py-20">
          <p className="ui-eyebrow">Your contributions</p>
          <h1 className="mt-4 text-5xl text-[var(--ink)] sm:text-6xl">
            Reviews and points
          </h1>
          {reviews === null || contributionCount === null ? (
            <div role="alert" className="ui-status-error mt-10">
              We couldn&apos;t load your reviews. Please try again.
            </div>
          ) : (
            <>
              <section className="ui-card mt-10 p-6 sm:p-8">
                <p className="ui-eyebrow">Community progress</p>
                <h2 className="mt-3 text-3xl text-[var(--ink)]">
                  {contributionCount * 10} points
                </h2>
                <p className="mt-2 text-[var(--ink-soft)]">
                  Earn 10 points for every active restaurant review.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {BADGES.map((badge) => {
                    const earned = contributionCount >= badge.count;
                    return (
                      <div
                        key={badge.count}
                        className={`rounded-2xl border p-4 ${earned ? "border-[var(--leaf)] bg-[var(--leaf-soft)]" : "border-[var(--line)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]"}`}
                      >
                        <p className="font-bold">{badge.name}</p>
                        <p className="mt-1 text-xs">
                          {earned ? "Earned" : `${badge.count} reviews`}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
              <section className="mt-12">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="ui-eyebrow">Your voice around town</p>
                    <h2 className="mt-2 text-3xl text-[var(--ink)]">
                      Your reviews
                    </h2>
                  </div>
                  <Link href="/customer" className="ui-button-secondary">
                    Find a restaurant
                  </Link>
                </div>
                <div className="mt-5 space-y-4">
                  {reviews.map((review) => (
                    <article key={review.reviewId} className="ui-card p-6">
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <Link
                            href={`/restaurants/${review.restaurantId}`}
                            className="text-xl font-bold text-[var(--ink)] hover:underline"
                          >
                            {review.restaurantName}
                          </Link>
                          <p className="mt-1 text-sm text-[var(--ink-muted)]">
                            Updated{" "}
                            {new Date(review.updatedAt).toLocaleDateString(
                              "en-US",
                            )}
                          </p>
                        </div>
                        <p
                          aria-label={`${review.stars} out of 5 stars`}
                          className="text-xl text-[var(--sun)]"
                        >
                          <span aria-hidden="true">
                            {"★".repeat(review.stars)}
                            {"☆".repeat(5 - review.stars)}
                          </span>
                        </p>
                      </div>
                      {review.reviewText ? (
                        <p className="mt-4 whitespace-pre-wrap text-[var(--ink-soft)]">
                          {review.reviewText}
                        </p>
                      ) : null}
                      <CustomerReviewEditor review={review} />
                    </article>
                  ))}
                  {!reviews.length ? (
                    <p className="ui-status-empty">
                      You haven&apos;t reviewed a local restaurant yet.
                    </p>
                  ) : null}
                </div>
              </section>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
