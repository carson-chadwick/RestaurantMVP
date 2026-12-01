import { redirect } from "next/navigation";
import { DarkHeader } from "@/components/dark-header";
import { requireRestaurantOwner } from "@/features/auth/guards";
import { PersonalProfileForm } from "@/features/profiles/profile-forms";
import { RestaurantProfileForm } from "@/features/restaurants/profile-components";
import {
  emptyRatingSummary,
  type WeeklyHours,
} from "@/features/restaurants/profile";

export default async function RestaurantProfilePage() {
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
      .select("id, name, address, phone, description, weekly_hours")
      .eq("owner_user_id", user.id)
      .single(),
  ]);
  if (
    profileError ||
    restaurantError ||
    !profile ||
    !restaurant ||
    !user.email
  ) {
    await supabase.auth.signOut();
    redirect("/login?error=access");
  }
  const restaurantProfile = {
    id: restaurant.id,
    name: restaurant.name,
    address: restaurant.address,
    phone: restaurant.phone,
    description: restaurant.description,
    weeklyHours: restaurant.weekly_hours as WeeklyHours | null,
    ratingSummary: emptyRatingSummary,
  };
  return (
    <main className="min-h-screen">
      <DarkHeader backHref="/restaurant" backLabel="Restaurant portal" />
      <div className="ui-container max-w-2xl py-10 sm:py-14">
        <section className="space-y-8">
          <div className="ui-card p-6 sm:p-10">
            <p className="ui-eyebrow">Owner account</p>
            <h1 className="mt-3 text-4xl text-[var(--ink)]">Your profile</h1>
            <div className="mt-8">
              <PersonalProfileForm
                accountType="owner"
                email={user.email}
                firstName={profile.first_name}
                lastName={profile.last_name}
              />
            </div>
          </div>
          <div className="ui-card p-6 sm:p-10">
            <p className="ui-eyebrow">Public listing</p>
            <h2 className="mt-3 text-3xl text-[var(--ink)]">
              Restaurant details
            </h2>
            <p className="mt-2 text-[var(--ink-soft)]">
              Give local diners the practical details they need to visit.
            </p>
            <div className="mt-8">
              <RestaurantProfileForm profile={restaurantProfile} />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
