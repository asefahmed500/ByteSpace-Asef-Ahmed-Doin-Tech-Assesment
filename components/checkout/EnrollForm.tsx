"use client";

import { useActionState } from "react";
import {
  enrollFreeAction,
  purchaseCourseAction,
  type EnrollState,
} from "@/lib/actions/enrollments";
import { FormMessage } from "@/components/ui/FormFeedback";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { formatPrice } from "@/lib/utils/format";

export function EnrollForm({
  courseId,
  slug,
  priceCents,
  currency,
  demo,
}: {
  courseId: string;
  slug: string;
  priceCents: number;
  currency: string;
  demo: boolean;
}) {
  const action =
    priceCents === 0
      ? enrollFreeAction.bind(null, courseId, slug)
      : purchaseCourseAction.bind(null, courseId, slug);
  const [state, formAction] = useActionState<EnrollState, FormData>(action, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <FormMessage message={state?.message} />
      <SubmitButton
        className="flex h-[52px] w-full items-center justify-center rounded-[24px] bg-electric text-[18px] leading-[1.2] font-medium text-sg-950 transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        pendingLabel={priceCents === 0 ? "Enrolling…" : "Processing…"}
      >
        {priceCents === 0
          ? "Enroll for free"
          : `Complete purchase · ${formatPrice(priceCents, currency)}`}
      </SubmitButton>
      {priceCents > 0 ? (
        <p className="text-center text-[13px] leading-[1.5] text-sg-400">
          {demo
            ? "Demo checkout: no real payment is processed. Orders are recorded locally so you can test the full flow."
            : "You will be redirected to the payment provider to complete your purchase securely."}
        </p>
      ) : (
        <p className="text-center text-[13px] leading-[1.5] text-sg-400">
          This course is free. Enroll to save your progress and unlock every lesson.
        </p>
      )}
    </form>
  );
}
