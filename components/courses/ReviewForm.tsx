"use client";

import { useActionState, useState } from "react";

import { submitReviewAction, type ReviewState } from "@/lib/actions/reviews";
import { RatingStarIcon } from "@/components/icons";
import { FieldError, FormMessage } from "@/components/ui/FormFeedback";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { primaryButtonClass, textareaClass } from "@/lib/ui/styles";

export function ReviewForm({
  courseId,
  slug,
  existing,
}: {
  courseId: string;
  slug: string;
  existing?: { rating: number; text: string } | null;
}) {
  const [state, action] = useActionState<ReviewState, FormData>(
    submitReviewAction.bind(null, courseId, slug),
    undefined,
  );
  const [rating, setRating] = useState(existing?.rating ?? 0);

  return (
    <form action={action} className="flex flex-col gap-4 rounded-[24px] border border-sg-200 bg-white p-6 sm:p-8">
      <h3 className="font-poppins text-[20px] font-semibold tracking-[-0.01em] text-sg-950">
        {existing ? "Your review" : "Write a review"}
      </h3>
      <FormMessage message={state?.message} tone={state?.success ? "success" : "error"} />

      <fieldset className="flex flex-col gap-2">
        <legend className="text-[14px] font-medium text-sg-950">Rating</legend>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="cursor-pointer rounded p-0.5 focus-within:outline focus-within:outline-2 focus-within:outline-persian">
              <input
                type="radio"
                name="rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                className="sr-only"
                aria-label={`${value} star${value === 1 ? "" : "s"}`}
              />
              <RatingStarIcon
                className={`h-8 w-8 transition-colors ${
                  value <= rating ? "text-electric-500" : "text-sg-200 hover:text-sg-300"
                }`}
              />
            </label>
          ))}
          <span className="ml-2 text-[14px] text-sg-400" aria-live="polite">
            {rating > 0 ? `${rating}/5` : "Select a rating"}
          </span>
        </div>
        <FieldError message={state?.errors?.rating} />
      </fieldset>

      <label className="flex flex-col gap-2">
        <span className="text-[14px] font-medium text-sg-950">Your review</span>
        <textarea
          name="text"
          defaultValue={existing?.text}
          placeholder="What did you like? What could be better?"
          maxLength={4000}
          aria-invalid={Boolean(state?.errors?.text) || undefined}
          className={textareaClass}
        />
        <FieldError message={state?.errors?.text} />
      </label>

      <SubmitButton className={`${primaryButtonClass} w-fit`} pendingLabel="Saving…">
        {existing ? "Update review" : "Submit review"}
      </SubmitButton>
    </form>
  );
}
