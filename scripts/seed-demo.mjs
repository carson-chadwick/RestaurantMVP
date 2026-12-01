import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createClient } from "@supabase/supabase-js";

const DEMO_ENV_FILE = ".env.demo.local";
const closed = { closed: true };
const hours = (weekdays, saturday, sunday = closed) => ({
  monday: weekdays,
  tuesday: weekdays,
  wednesday: weekdays,
  thursday: weekdays,
  friday: weekdays,
  saturday,
  sunday,
});

export const demoRestaurants = [
  {
    key: "rio-sonora",
    name: "Río Sonora (Demo · Unaffiliated)",
    owner: ["Marisol", "Vega"],
    address: "279 E 300 S, Provo, UT 84606",
    phone: "(801) 691-1599",
    description:
      "Demo listing using public information for a family-run Sonoran restaurant in Provo. Dining+ is not affiliated with Río Sonora.",
    weeklyHours: {
      monday: closed,
      tuesday: { open: "11:00", close: "20:00" },
      wednesday: { open: "11:00", close: "20:00" },
      thursday: { open: "11:00", close: "20:00" },
      friday: { open: "11:00", close: "21:00" },
      saturday: { open: "11:00", close: "21:00" },
      sunday: { open: "11:00", close: "16:00" },
    },
  },
  {
    key: "lomitos",
    name: "Lomito’s (Demo · Unaffiliated)",
    owner: ["Camila", "Rojas"],
    address: "180 Center Street, Orem, UT 84057",
    phone: "(801) 607-1602",
    description:
      "Demo listing using public information for a Latin American restaurant in Orem known for fresh empanadas and sandwiches. Dining+ is not affiliated with Lomito’s.",
    weeklyHours: hours(
      { open: "11:30", close: "20:00" },
      { open: "11:30", close: "20:00" },
    ),
  },
  {
    key: "sushi-up",
    name: "Sushi Up (Demo · Unaffiliated)",
    owner: ["Hana", "Mori"],
    address: "1166 W 800 N, Orem, UT 84057",
    phone: "(801) 607-2473",
    description:
      "Demo listing using public information for a locally owned, family-operated sushi restaurant in Orem. Dining+ is not affiliated with Sushi Up.",
    weeklyHours: hours(
      { open: "11:30", close: "21:00" },
      { open: "12:00", close: "21:00" },
    ),
  },
];

export const demoCustomers = [
  ["avery", "Avery", "Stone"],
  ["jordan", "Jordan", "Lee"],
  ["morgan", "Morgan", "Rivera"],
  ["riley", "Riley", "Chen"],
].map(([key, firstName, lastName]) => ({ key, firstName, lastName }));
export const demoReviews = [
  ["avery", "rio-sonora", 5, "Warm service and a memorable neighborhood meal."],
  [
    "jordan",
    "rio-sonora",
    4,
    "A welcoming local spot I would happily visit again.",
  ],
  [
    "morgan",
    "lomitos",
    5,
    "The fresh flavors made this feel like a real Orem find.",
  ],
  [
    "riley",
    "sushi-up",
    4,
    "Friendly people and a relaxed neighborhood atmosphere.",
  ],
  ["avery", "sushi-up", 5, "A great independent place to share with friends."],
];

function parseEnvFile(path) {
  if (!existsSync(path)) return {};
  return Object.fromEntries(
    readFileSync(path, "utf8")
      .split(/\r?\n/)
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const i = line.indexOf("=");
        return [
          line.slice(0, i),
          line.slice(i + 1).replace(/^['"]|['"]$/g, ""),
        ];
      }),
  );
}

export function loadDemoEnvironment() {
  const local = parseEnvFile(".env.local");
  const demo = parseEnvFile(DEMO_ENV_FILE);
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? local.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    local.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let password =
    process.env.DINING_PLUS_DEMO_PASSWORD ?? demo.DINING_PLUS_DEMO_PASSWORD;
  if (!url || !key) throw new Error("Missing Supabase URL or publishable key.");
  if (!password) {
    password = randomBytes(24).toString("base64url");
    writeFileSync(DEMO_ENV_FILE, `DINING_PLUS_DEMO_PASSWORD=${password}\n`, {
      flag: "wx",
    });
  }
  return { url, key, password };
}

export function accountEmail(role, key) {
  return `demo.${role}.${key}@example.com`;
}
function clientFor(env) {
  return createClient(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function ensureAccount(
  env,
  role,
  key,
  firstName,
  lastName,
  restaurantName,
) {
  const client = clientFor(env);
  const email = accountEmail(role, key);
  let login = await client.auth.signInWithPassword({
    email,
    password: env.password,
  });
  if (login.error) {
    const signup = await client.auth.signUp({
      email,
      password: env.password,
      options: {
        data: {
          account_type: role === "owner" ? "restaurant_owner" : "customer",
          first_name: firstName,
          last_name: lastName,
          ...(restaurantName ? { restaurant_name: restaurantName } : {}),
        },
      },
    });
    if (signup.error)
      throw new Error(`Could not create ${email}: ${signup.error.message}`);
    login = await client.auth.signInWithPassword({
      email,
      password: env.password,
    });
  }
  if (login.error) throw new Error(`Could not sign in ${email}.`);
  return client;
}

export async function seedDemoData() {
  const env = loadDemoEnvironment();
  const restaurantIds = new Map();
  const customers = new Map();
  for (const restaurant of demoRestaurants) {
    const client = await ensureAccount(
      env,
      "owner",
      restaurant.key,
      restaurant.owner[0],
      restaurant.owner[1],
      restaurant.name,
    );
    const existing = await client.from("restaurants").select("id").single();
    if (existing.error) throw new Error(`Could not load ${restaurant.name}.`);
    const update = await client
      .from("restaurants")
      .update({
        name: restaurant.name,
        address: restaurant.address,
        phone: restaurant.phone,
        description: restaurant.description,
        weekly_hours: restaurant.weeklyHours,
      })
      .eq("id", existing.data.id);
    if (update.error) throw new Error(`Could not update ${restaurant.name}.`);
    restaurantIds.set(restaurant.key, existing.data.id);
  }
  for (const customer of demoCustomers)
    customers.set(
      customer.key,
      await ensureAccount(
        env,
        "customer",
        customer.key,
        customer.firstName,
        customer.lastName,
      ),
    );
  let created = 0;
  for (const [customerKey, restaurantKey, stars, reviewText] of demoReviews) {
    const client = customers.get(customerKey);
    const restaurantId = restaurantIds.get(restaurantKey);
    const existing = await client.rpc("get_customer_restaurant_review", {
      target_restaurant_id: restaurantId,
    });
    if (existing.error) throw new Error("Could not inspect demo reviews.");
    if (!existing.data?.length) {
      const result = await client.rpc("submit_restaurant_review", {
        target_restaurant_id: restaurantId,
        rating_stars: stars,
        rating_review_text: reviewText,
      });
      if (result.error) throw new Error("Could not create a demo review.");
      created += 1;
    }
  }
  console.log(
    `Demo seed complete: ${demoRestaurants.length} restaurants, ${demoCustomers.length} customers, ${created} new reviews.`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  seedDemoData().catch((error) => {
    console.error(
      error instanceof Error ? error.message : "Demo seeding failed.",
    );
    process.exitCode = 1;
  });
