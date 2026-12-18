"use client";

import { useActionState } from "react";

import { changePasswordAction, type AccountFormState } from "@/lib/actions/account";
import { FieldError, FormMessage } from "@/components/ui/FormFeedback";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { labelClass, primaryButtonClass } from "@/lib/ui/styles";

export function PasswordForm() {
  const [state, action] = useActionState<AccountFormState, FormData>(
    changePasswordAction,
    undefined,
  );

  return (
    <form
      action={action}
      className="flex flex-col gap-5 rounded-[24px] border border-sg-200 bg-white p-6"
    >
      <h2 className="font-poppins text-[20px] font-semibold text-sg-950">Password</h2>
      <FormMessage message={state?.message} tone={state?.success ? "success" : "error"} />

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Current password</span>
        <PasswordInput id="currentPassword" name="currentPassword" autoComplete="current-password" />
        <FieldError message={state?.errors?.currentPassword} />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>New password</span>
        <PasswordInput id="newPassword" name="newPassword" autoComplete="new-password" />
        <FieldError message={state?.errors?.newPassword} />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Confirm new password</span>
        <PasswordInput id="confirmPassword" name="confirmPassword" autoComplete="new-password" />
        <FieldError message={state?.errors?.confirmPassword} />
      </label>

      <SubmitButton className={`${primaryButtonClass} w-fit`} pendingLabel="Updating…">
        Update password
      </SubmitButton>
    </form>
  );
}
