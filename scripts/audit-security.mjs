import { existsSync, readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

function parse(path) {
  if (!existsSync(path)) return {};
  return Object.fromEntries(
    readFileSync(path, "utf8")
      .split(/\r?\n/)
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const separator = line.indexOf("=");
        return [line.slice(0, separator), line.slice(separator + 1)];
      }),
  );
}
const environment = {
  ...parse(".env.local"),
  ...parse(".env.demo.local"),
  ...process.env,
};
const url = environment.NEXT_PUBLIC_SUPABASE_URL;
const key = environment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const password = environment.DINING_PLUS_DEMO_PASSWORD;
if (!url || !key || !password)
  throw new Error("Demo security configuration is missing.");
const makeClient = () =>
  createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
async function signedInClient(email) {
  const client = makeClient();
  const result = await client.auth.signInWithPassword({ email, password });
  if (result.error) throw new Error(`Could not sign in ${email}.`);
  return client;
}

const anonymous = makeClient();
const publicRestaurants = await anonymous.rpc("list_public_restaurants", {
  search_text: "Demo",
  result_limit: 12,
  result_offset: 0,
});
const anonymousPoints = await anonymous.rpc("get_customer_contribution_count");
const anonymousReviewsTable = await anonymous
  .from("restaurant_reviews")
  .select("id");

const customer = await signedInClient("demo.customer.avery@example.com");
const [ownProfile, directReviews, ownerProfiles, restaurants] =
  await Promise.all([
    customer.from("customer_profiles").select("user_id"),
    customer.from("restaurant_reviews").select("id"),
    customer.from("owner_profiles").select("user_id"),
    customer.from("restaurants").select("id"),
  ]);

const owner = await signedInClient("demo.owner.rio-sonora@example.com");
const [
  ownerProfile,
  ownerRestaurant,
  customerProfiles,
  ownerDirectReviews,
  ownerPoints,
] = await Promise.all([
  owner.from("owner_profiles").select("user_id"),
  owner.from("restaurants").select("id"),
  owner.from("customer_profiles").select("user_id"),
  owner.from("restaurant_reviews").select("id"),
  owner.rpc("get_customer_contribution_count"),
]);

const checks = {
  anonymousPointsDenied: Boolean(anonymousPoints.error),
  anonymousReviewTableHidden:
    Boolean(anonymousReviewsTable.error) ||
    (anonymousReviewsTable.data?.length ?? 0) === 0,
  customerOwnProfileOnly: ownProfile.data?.length === 1,
  customerDirectReviewsHidden:
    Boolean(directReviews.error) || (directReviews.data?.length ?? 0) === 0,
  customerOwnerProfilesHidden: (ownerProfiles.data?.length ?? 0) === 0,
  customerRestaurantsHidden: (restaurants.data?.length ?? 0) === 0,
  ownerOwnProfileOnly: ownerProfile.data?.length === 1,
  ownerOwnRestaurantOnly: ownerRestaurant.data?.length === 1,
  ownerCustomerProfilesHidden: (customerProfiles.data?.length ?? 0) === 0,
  ownerDirectReviewsHidden:
    Boolean(ownerDirectReviews.error) ||
    (ownerDirectReviews.data?.length ?? 0) === 0,
  ownerPointsDenied: Boolean(ownerPoints.error),
  publicDemoRestaurants: publicRestaurants.data?.length === 3,
};
console.log(JSON.stringify(checks, null, 2));
if (Object.values(checks).some((passed) => !passed)) process.exitCode = 1;
