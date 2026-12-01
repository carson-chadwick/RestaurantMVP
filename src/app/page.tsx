import Link from "next/link";
import { Brand } from "@/components/brand";
import { PublicAccountNavigation } from "@/features/auth/public-account-navigation";

export default async function Home() {
  return (
    <main>
      <section className="overflow-hidden bg-[var(--leaf)] text-white">
        <div className="ui-container min-h-[78svh]">
          <header className="flex flex-wrap items-center justify-between gap-4 py-6">
            <Brand inverse />
            {await PublicAccountNavigation({
              includeBrowse: true,
              includeSignupAction: true,
              inverse: true,
            })}
          </header>
          <div className="grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_.9fr] lg:py-24">
            <div>
              <p className="text-sm font-extrabold tracking-[.14em] text-[var(--sun-soft)] uppercase">
                Good food deserves to be found
              </p>
              <h1 className="mt-5 max-w-3xl text-5xl font-extrabold text-white sm:text-7xl">
                Help your neighborhood favorites get noticed.
              </h1>
              <p className="mt-7 max-w-2xl text-lg leading-8 text-white/85 sm:text-xl">
                Dining+ gives independent restaurants a useful local home and
                gives diners points for sharing honest, anonymous reviews.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/restaurant/signup" className="ui-button-sun">
                  List your restaurant
                </Link>
                <Link href="/restaurants" className="ui-button-inverse">
                  Explore nearby places
                </Link>
              </div>
            </div>
            <div className="relative rounded-[2rem] border-2 border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-sm sm:p-8">
              <div className="rounded-3xl bg-[var(--cream)] p-6 text-[var(--ink)]">
                <p className="ui-eyebrow">Around Provo & Orem</p>
                <h2 className="mt-3 text-3xl">
                  Small restaurants. Big local stories.
                </h2>
                <div className="mt-6 space-y-3">
                  {[
                    "Family-run favorites",
                    "Neighborhood discoveries",
                    "Community-powered reviews",
                  ].map((item, index) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 rounded-2xl bg-white p-4 font-bold"
                    >
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--sun-soft)] text-[var(--leaf)]">
                        {index + 1}
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <p className="ui-eyebrow text-center">Built for local growth</p>
          <h2 className="mx-auto mt-4 max-w-3xl text-center text-4xl text-[var(--ink)] sm:text-5xl">
            A simple way to build recognition in your community.
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              [
                "Be discoverable",
                "Create a public listing with the details customers need, even if you do not have a website.",
              ],
              [
                "Build trust",
                "Collect anonymous star ratings and written experiences in one approachable place.",
              ],
              [
                "Reward participation",
                "Diners earn 10 points for each active restaurant review they share.",
              ],
            ].map(([title, copy], index) => (
              <article key={title} className="ui-card p-7">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--leaf-soft)] font-extrabold text-[var(--leaf)]">
                  {index + 1}
                </span>
                <h3 className="mt-5 text-2xl text-[var(--ink)]">{title}</h3>
                <p className="mt-3 leading-7 text-[var(--ink-soft)]">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-[var(--sun-soft)] px-4 py-20 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-7 text-center md:flex-row md:text-left">
          <div>
            <p className="ui-eyebrow">Put your restaurant on the local map</p>
            <h2 className="mt-3 text-4xl text-[var(--ink)]">
              Your next regular might be looking now.
            </h2>
          </div>
          <Link
            href="/restaurant/signup"
            className="ui-button-primary shrink-0"
          >
            Create a free listing
          </Link>
        </div>
      </section>
    </main>
  );
}
