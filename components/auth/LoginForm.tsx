"use client";

import Link from "next/link";
import { useActionState } from "react";

import { loginAction, type AuthFormState } from "@/lib/actions/auth";
import { FieldError, FormMessage } from "@/components/ui/FormFeedback";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui/styles";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState<AuthFormState, FormData>(loginAction, undefined);

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <FormMessage message={state?.message} />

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
          autoComplete="current-password"
          invalid={Boolean(state?.errors?.password)}
        />
        <FieldError message={state?.errors?.password} />
      </label>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <SubmitButton className={primaryButtonClass} pendingLabel="Signing in…">
          Sign In
        </SubmitButton>
        <Link
          href="/forgot-password"
          className="text-[14px] font-medium text-persian hover:underline"
        >
          Forgot password?
        </Link>
      </div>
    </form>
  );
}
