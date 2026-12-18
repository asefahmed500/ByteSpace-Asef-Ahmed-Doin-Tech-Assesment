"use client";

import Link from "next/link";
import { useActionState } from "react";

import { forgotPasswordAction, type ForgotPasswordState } from "@/lib/actions/auth";
import { FormMessage } from "@/components/ui/FormFeedback";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui/styles";

export function ForgotPasswordForm() {
  const [state, action] = useActionState<ForgotPasswordState, FormData>(
    forgotPasswordAction,
    undefined,
  );

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <FormMessage message={state?.message} tone={state?.devResetUrl ? "info" : "success"} />

      {state?.devResetUrl ? (
        <div className="rounded-xl border border-dashed border-persian/40 bg-persian/5 p-4 text-[13px] leading-[1.6] text-sg-700">
          <p className="font-medium text-sg-950">Development mode</p>
          <p>
            No email provider is configured, so the reset link is shown here instead
            of being emailed.{" "}
            <Link href={state.devResetUrl} className="font-medium text-persian underline">
              Open the reset link
            </Link>
          </p>
        </div>
      ) : null}

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Email</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder="designer@example.com"
          className={inputClass}
        />
      </label>

      <SubmitButton className={primaryButtonClass} pendingLabel="Sending…">
        Send reset link
      </SubmitButton>

      <p className="text-center text-[15px] text-sg-700">
        Remembered it?{" "}
        <Link href="/login" className="font-medium text-persian hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
