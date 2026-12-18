"use client";

import { useActionState } from "react";

import { applyForCreatorAction, type CreatorApplyState } from "@/lib/actions/creator";
import { FieldError, FormMessage } from "@/components/ui/FormFeedback";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { inputClass, labelClass, primaryButtonClass, textareaClass } from "@/lib/ui/styles";

export function CreatorApplicationForm() {
  const [state, action] = useActionState<CreatorApplyState, FormData>(
    applyForCreatorAction,
    undefined,
  );

  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage message={state?.message} tone={state?.success ? "success" : "error"} />

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Why do you want to teach on ByteSpace?</span>
        <textarea
          name="motivation"
          placeholder="Tell us about your expertise and the course you'd like to build."
          className={textareaClass}
          aria-invalid={Boolean(state?.errors?.motivation) || undefined}
        />
        <FieldError message={state?.errors?.motivation} />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Portfolio or website (optional)</span>
        <input
          name="portfolioUrl"
          type="url"
          placeholder="https://your-portfolio.com"
          className={inputClass}
        />
        <FieldError message={state?.errors?.portfolioUrl} />
      </label>

      <SubmitButton className={`${primaryButtonClass} w-fit`} pendingLabel="Submitting…">
        Submit application
      </SubmitButton>
    </form>
  );
}
