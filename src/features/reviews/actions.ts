"use server";

import { revalidatePath } from "next/cache";

import { requireCustomer } from "@/features/auth/guards";

import type { ReviewActionState } from "./types";
import { idSchema, reviewTextSchema, starsSchema } from "./validation";

function value(formData: FormData, key: string) {
  const result = formData.get(key);
  return typeof result === "string" ? result : "";
}

function validatedReview(formData: FormData) {
  const stars = starsSchema.safeParse(value(formData, "stars"));
  const reviewText = reviewTextSchema.safeParse(value(formData, "reviewText"));
  if (!stars.success)
    return { error: { fieldError: "Choose a rating from 1 to 5." } };
  if (!reviewText.success) {
    return { error: { reviewTextError: reviewText.error.issues[0]?.message } };
  }
  return { stars: stars.data, reviewText: reviewText.data || undefined };
}

function refresh(restaurantId: string) {
  revalidatePath("/customer");
  revalidatePath("/customer/activity");
  revalidatePath("/restaurants");
  revalidatePath(`/restaurants/${restaurantId}`);
  revalidatePath("/restaurant");
}

export async function submitRestaurantReview(
  _state: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const restaurantId = idSchema.safeParse(value(formData, "restaurantId"));
  const review = validatedReview(formData);
  if (!restaurantId.success)
    return { formError: "This restaurant is invalid." };
  if ("error" in review)
    return review.error ?? { formError: "This review is invalid." };

  const { supabase } = await requireCustomer();
  const { error } = await supabase.rpc("submit_restaurant_review", {
    target_restaurant_id: restaurantId.data,
    rating_stars: review.stars,
    rating_review_text: review.reviewText,
  });
  if (error)
    return {
      formError:
        "We couldn't submit this review. You may already have reviewed this restaurant.",
    };
  refresh(restaurantId.data);
  return { success: "Review submitted — you earned 10 points!" };
}

export async function updateRestaurantReview(
  _state: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const reviewId = idSchema.safeParse(value(formData, "reviewId"));
  const restaurantId = idSchema.safeParse(value(formData, "restaurantId"));
  const review = validatedReview(formData);
  if (!reviewId.success || !restaurantId.success)
    return { formError: "This review is invalid." };
  if ("error" in review)
    return review.error ?? { formError: "This review is invalid." };

  const { supabase } = await requireCustomer();
  const { error } = await supabase.rpc("update_restaurant_review", {
    target_review_id: reviewId.data,
    rating_stars: review.stars,
    rating_review_text: review.reviewText,
  });
  if (error) return { formError: "We couldn't update this review." };
  refresh(restaurantId.data);
  return { success: "Review updated." };
}

export async function deleteRestaurantReview(
  _state: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const reviewId = idSchema.safeParse(value(formData, "reviewId"));
  const restaurantId = idSchema.safeParse(value(formData, "restaurantId"));
  if (!reviewId.success || !restaurantId.success)
    return { formError: "This review is invalid." };
  const { supabase } = await requireCustomer();
  const { error } = await supabase.rpc("delete_restaurant_review", {
    target_review_id: reviewId.data,
  });
  if (error) return { formError: "We couldn't delete this review." };
  refresh(restaurantId.data);
  return { success: "Review deleted." };
}
