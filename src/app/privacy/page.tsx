import { DarkHeader } from "@/components/dark-header";
import { PublicAccountNavigation } from "@/features/auth/public-account-navigation";

export default async function PrivacyPage() {
  return (
    <main className="min-h-screen">
      <DarkHeader>
        {await PublicAccountNavigation({ compact: true, inverse: true })}
      </DarkHeader>
      <article className="ui-card ui-container my-10 max-w-3xl p-6 sm:my-14 sm:p-12">
        <p className="ui-eyebrow mt-10">How we handle information</p>
        <h1 className="mt-3 text-5xl text-[var(--ink)]">Privacy policy</h1>
        <p className="mt-3 text-sm text-stone-500">
          Last updated November 30, 2026
        </p>
        <div className="mt-10 space-y-9 leading-7 text-[var(--ink-soft)]">
          <section>
            <h2 className="text-2xl text-[var(--ink)]">Information we use</h2>
            <p className="mt-2">
              Dining Plus stores account information, restaurant listings, and
              customer reviews needed to provide local discovery and points.
            </p>
          </section>
          <section>
            <h2 className="text-2xl text-[var(--ink)]">Restaurant owners</h2>
            <p className="mt-2">
              Restaurant owners can manage only their own listing. They do not
              receive customer names or email addresses through reviews.
            </p>
          </section>
          <section>
            <h2 className="text-2xl text-[var(--ink)]">Ratings</h2>
            <p className="mt-2">
              Restaurant rating averages, counts, stars, and written reviews are
              public. Reviewer identities are not included in public review
              results.
            </p>
          </section>
          <section>
            <h2 className="text-2xl text-[var(--ink)]">
              Retention and security
            </h2>
            <p className="mt-2">
              Reviews remain until a customer edits or deletes them. Dining Plus
              limits sensitive reads and writes through authenticated,
              authorized server and database controls.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
