export type CustomerReview = {
  reviewId: string;
  restaurantId: string;
  restaurantName: string;
  stars: number;
  reviewText: string | null;
  submittedAt: string;
  updatedAt: string;
};

export type ReviewActionState = {
  fieldError?: string;
  reviewTextError?: string;
  formError?: string;
  success?: string;
};
