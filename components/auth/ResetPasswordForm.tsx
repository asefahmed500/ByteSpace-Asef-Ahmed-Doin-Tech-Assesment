"use client";

import Link from "next/link";
import { useActionState } from "react";

import { resetPasswordAction, type ResetPasswordState } from "@/lib/actions/auth";
import { FieldError, FormMessage } from "@/components/ui/FormFeedback";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { labelClass, primaryButtonClass } from "@/lib/ui/styles";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState<ResetPasswordState, FormData>(
    resetPasswordAction,
    undefined,
  );

  if (state?.success) {
    return (
      <div className="flex flex-col gap-5">
        <FormMessage message={state.message} tone="success" />
        <Link
          href="/login"
          className="flex h-[46px] w-fit items-center rounded-[24px] bg-electric px-6 text-[16px] font-medium text-sg-950"
        >
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="token" value={token} />
      <FormMessage message={state?.message} />

      <label className="flex flex-col gap-2">
        <span className={labelClass}>New password</span>
        <PasswordInput id="password" name="password" autoComplete="new-password" />
        <FieldError message={state?.errors?.password} />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Confirm new password</span>
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          autoComplete="new-password"
        />
        <FieldError message={state?.errors?.confirmPassword} />
      </label>

      <SubmitButton className={primaryButtonClass} pendingLabel="Updating…">
        Update password
      </SubmitButton>
    </form>
  );
}
