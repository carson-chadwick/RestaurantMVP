import { createClient } from "@/lib/supabase/server";

import type { CustomerReview } from "./types";

function mapReview(row: {
  review_id: string;
  restaurant_id: string;
  restaurant_name: string;
  stars: number;
  review_text: string | null;
  submitted_at: string;
  updated_at: string;
}): CustomerReview {
  return {
    reviewId: row.review_id,
    restaurantId: row.restaurant_id,
    restaurantName: row.restaurant_name,
    stars: row.stars,
    reviewText: row.review_text,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
  };
}

export async function loadCustomerReviews() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_customer_reviews");
  if (error) throw new Error("customer_reviews_unavailable");
  return (data ?? []).map(mapReview);
}

export async function loadCustomerContributionCount() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_customer_contribution_count");
  if (error) throw new Error("customer_points_unavailable");
  return Number(data ?? 0);
}

export async function loadRestaurantReviewContext(restaurantId: string) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { isCustomer: false, review: null };
  const { data: role } = await supabase
    .from("account_roles")
    .select("role")
    .eq("user_id", auth.user.id)
    .maybeSingle();
  if (role?.role !== "customer") return { isCustomer: false, review: null };
  const { data, error } = await supabase.rpc("get_customer_restaurant_review", {
    target_restaurant_id: restaurantId,
  });
  if (error) throw new Error("customer_review_unavailable");
  const row = data?.[0];
  return {
    isCustomer: true,
    review: row
      ? {
          reviewId: row.review_id,
          restaurantId,
          restaurantName: "",
          stars: row.stars,
          reviewText: row.review_text,
          submittedAt: row.submitted_at,
          updatedAt: row.updated_at,
        }
      : null,
  };
}
