"use client";

import { useActionState } from "react";

import { contactAction, type ContactState } from "@/lib/actions/support";
import { FieldError, FormMessage } from "@/components/ui/FormFeedback";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { inputClass, labelClass, primaryButtonClass, textareaClass } from "@/lib/ui/styles";

export function ContactForm() {
  const [state, action] = useActionState<ContactState, FormData>(contactAction, undefined);

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage message={state?.message} tone={state?.success ? "success" : "error"} />

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Name</span>
          <input name="name" className={inputClass} autoComplete="name" />
          <FieldError message={state?.errors?.name} />
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Email</span>
          <input name="email" type="email" className={inputClass} autoComplete="email" />
          <FieldError message={state?.errors?.email} />
        </label>
      </div>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Subject</span>
        <input name="subject" className={inputClass} />
        <FieldError message={state?.errors?.subject} />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Message</span>
        <textarea name="message" className={textareaClass} />
        <FieldError message={state?.errors?.message} />
      </label>

      <SubmitButton className={`${primaryButtonClass} w-fit`} pendingLabel="Sending…">
        Send message
      </SubmitButton>
    </form>
  );
}
