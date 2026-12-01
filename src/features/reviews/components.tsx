"use client";

import { useActionState, useState } from "react";

import {
  deleteRestaurantReview,
  submitRestaurantReview,
  updateRestaurantReview,
} from "./actions";
import type { CustomerReview, ReviewActionState } from "./types";

const initialState: ReviewActionState = {};

function StarInput({
  defaultValue = 0,
  id,
}: {
  defaultValue?: number;
  id: string;
}) {
  const [selected, setSelected] = useState(defaultValue);
  return (
    <fieldset>
      <legend className="font-semibold text-[var(--ink)]">Your rating</legend>
      <div className="mt-2 flex w-fit gap-1">
        {[1, 2, 3, 4, 5].map((stars) => (
          <label
            key={stars}
            className="cursor-pointer rounded-md p-1 text-3xl text-[var(--sun)] focus-within:outline-2"
          >
            <input
              className="sr-only"
              type="radio"
              name="stars"
              value={stars}
              defaultChecked={defaultValue === stars}
              onChange={() => setSelected(stars)}
              required
            />
            <span aria-hidden="true">{stars <= selected ? "★" : "☆"}</span>
            <span className="sr-only">{stars} out of 5 stars</span>
          </label>
        ))}
      </div>
      <p id={`${id}-help`} className="mt-1 text-sm text-[var(--ink-soft)]">
        Choose from one to five stars.
      </p>
    </fieldset>
  );
}

function Fields({
  review,
  id,
}: {
  review?: CustomerReview | null;
  id: string;
}) {
  return (
    <>
      <StarInput defaultValue={review?.stars} id={id} />
      <label className="block font-semibold text-[var(--ink)]">
        Share a few words{" "}
        <span className="font-normal text-[var(--ink-muted)]">(optional)</span>
        <textarea
          name="reviewText"
          defaultValue={review?.reviewText ?? ""}
          maxLength={1000}
          rows={4}
          className="ui-field mt-2 resize-y"
        />
      </label>
    </>
  );
}

export function RestaurantReviewForm({
  restaurantId,
  review,
}: {
  restaurantId: string;
  review: CustomerReview | null;
}) {
  const action = review ? updateRestaurantReview : submitRestaurantReview;
  const [state, formAction, pending] = useActionState(action, initialState);
  return (
    <form action={formAction} className="mt-6 space-y-5">
      <input type="hidden" name="restaurantId" value={restaurantId} />
      {review ? (
        <input type="hidden" name="reviewId" value={review.reviewId} />
      ) : null}
      <Fields review={review} id={`review-${restaurantId}`} />
      {state.fieldError || state.reviewTextError || state.formError ? (
        <p role="alert" className="text-sm text-red-700">
          {state.fieldError ?? state.reviewTextError ?? state.formError}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="ui-status-success text-sm">
          {state.success}
        </p>
      ) : null}
      <button disabled={pending} className="ui-button-primary" type="submit">
        {pending ? "Saving…" : review ? "Update review" : "Publish review"}
      </button>
    </form>
  );
}

export function CustomerReviewEditor({ review }: { review: CustomerReview }) {
  const [updateState, updateAction, updating] = useActionState(
    updateRestaurantReview,
    initialState,
  );
  const [deleteState, deleteAction, deleting] = useActionState(
    deleteRestaurantReview,
    initialState,
  );
  return (
    <details className="mt-5 border-t border-[var(--line)] pt-4">
      <summary className="cursor-pointer font-bold text-[var(--leaf)]">
        Edit review
      </summary>
      <form action={updateAction} className="mt-5 space-y-5">
        <input type="hidden" name="reviewId" value={review.reviewId} />
        <input type="hidden" name="restaurantId" value={review.restaurantId} />
        <Fields review={review} id={`edit-${review.reviewId}`} />
        {updateState.fieldError ||
        updateState.reviewTextError ||
        updateState.formError ? (
          <p role="alert" className="text-sm text-red-700">
            {updateState.fieldError ??
              updateState.reviewTextError ??
              updateState.formError}
          </p>
        ) : null}
        {updateState.success ? (
          <p role="status" className="text-sm text-green-700">
            {updateState.success}
          </p>
        ) : null}
        <button
          disabled={updating}
          className="ui-button-secondary"
          type="submit"
        >
          {updating ? "Saving…" : "Save changes"}
        </button>
      </form>
      <form action={deleteAction} className="mt-5">
        <input type="hidden" name="reviewId" value={review.reviewId} />
        <input type="hidden" name="restaurantId" value={review.restaurantId} />
        {deleteState.formError ? (
          <p role="alert" className="mb-2 text-sm text-red-700">
            {deleteState.formError}
          </p>
        ) : null}
        <button
          disabled={deleting}
          className="text-sm font-bold text-red-700 underline"
          type="submit"
        >
          {deleting ? "Deleting…" : "Delete review and remove 10 points"}
        </button>
      </form>
    </details>
  );
}
