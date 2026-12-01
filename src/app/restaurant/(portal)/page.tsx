import Link from "next/link";
import { redirect } from "next/navigation";
import { DarkHeader } from "@/components/dark-header";
import { logout } from "@/features/auth/actions";
import { requireRestaurantOwner } from "@/features/auth/guards";

function PortalHeader() {
  return (
    <DarkHeader>
      <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">
        <Link href="/restaurant/profile" className="ui-button-inverse">
          Edit listing
        </Link>
        <form action={logout}>
          <button type="submit" className="ui-button-inverse">
            Sign out
          </button>
        </form>
      </div>
    </DarkHeader>
  );
}

export default async function RestaurantPage() {
  const { supabase, user } = await requireRestaurantOwner();
  const [
    { data: profile, error: profileError },
    { data: restaurant, error: restaurantError },
  ] = await Promise.all([
    supabase
      .from("owner_profiles")
      .select("first_name, last_name")
      .eq("user_id", user.id)
      .single(),
    supabase
      .from("restaurants")
      .select("id, name")
      .eq("owner_user_id", user.id)
      .single(),
  ]);
  if (profileError || restaurantError || !profile || !restaurant) {
    await supabase.auth.signOut();
    redirect("/login?error=access");
  }
  const { data: publicRows } = await supabase.rpc("get_public_restaurant", {
    target_restaurant_id: restaurant.id,
  });
  const summary = publicRows?.[0];
  return (
    <main className="min-h-screen">
      <PortalHeader />
      <div className="ui-container max-w-5xl py-14 sm:py-20">
        <p className="ui-eyebrow">Your local listing</p>
        <h1 className="mt-4 text-5xl text-[var(--ink)] sm:text-6xl">
          {restaurant.name}
        </h1>
        <p className="mt-4 text-lg text-[var(--ink-soft)]">
          Managed by {profile.first_name} {profile.last_name}
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <article className="ui-card p-6 sm:p-8">
            <p className="ui-eyebrow">Community reputation</p>
            <p className="mt-3 text-4xl font-bold text-[var(--ink)]">
              {summary?.average_rating ?? "New"}
            </p>
            <p className="mt-2 text-[var(--ink-soft)]">
              {summary?.rating_count ?? 0} customer reviews
            </p>
          </article>
          <article className="ui-card p-6 sm:p-8">
            <p className="ui-eyebrow">Keep customers informed</p>
            <h2 className="mt-3 text-2xl text-[var(--ink)]">
              Your profile is your local home base.
            </h2>
            <p className="mt-3 text-[var(--ink-soft)]">
              Keep your description, phone, address, and hours current.
            </p>
          </article>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={`/restaurants/${restaurant.id}`}
            className="ui-button-primary"
          >
            View public listing
          </Link>
          <Link href="/restaurant/profile" className="ui-button-secondary">
            Edit restaurant details
          </Link>
        </div>
      </div>
    </main>
  );
}
