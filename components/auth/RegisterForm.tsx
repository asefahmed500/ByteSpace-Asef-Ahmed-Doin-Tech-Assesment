"use client";

import { useActionState } from "react";

import { registerAction, type AuthFormState } from "@/lib/actions/auth";
import { FieldError, FormMessage } from "@/components/ui/FormFeedback";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui/styles";

export function RegisterForm({ next }: { next?: string }) {
  const [state, action] = useActionState<AuthFormState, FormData>(registerAction, undefined);

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <FormMessage message={state?.message} />

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Full Name</span>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Jamie Davis"
          defaultValue={state?.values?.name}
          aria-invalid={Boolean(state?.errors?.name) || undefined}
          className={inputClass}
        />
        <FieldError message={state?.errors?.name} />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Email</span>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="designer@example.com"
          defaultValue={state?.values?.email}
          aria-invalid={Boolean(state?.errors?.email) || undefined}
          className={inputClass}
        />
        <FieldError message={state?.errors?.email} />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Password</span>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          invalid={Boolean(state?.errors?.password)}
        />
        <FieldError message={state?.errors?.password} />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Confirm Password</span>
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          autoComplete="new-password"
          invalid={Boolean(state?.errors?.confirmPassword)}
        />
        <FieldError message={state?.errors?.confirmPassword} />
      </label>

      <SubmitButton className={`${primaryButtonClass} w-fit`} pendingLabel="Creating account…">
        Continue
      </SubmitButton>
    </form>
  );
}
