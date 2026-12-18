"use client";

import { useActionState } from "react";
import { subscribeNewsletterAction, type NewsletterState } from "@/lib/actions/newsletter";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function NewsletterForm() {
  const [state, action] = useActionState<NewsletterState, FormData>(
    subscribeNewsletterAction,
    undefined,
  );

  return (
    <div className="flex flex-col gap-3">
      <form action={action} className="flex flex-col items-stretch gap-3 min-[420px]:flex-row min-[420px]:items-start min-[420px]:gap-4">
        <label className="w-full max-w-[376px]">
          <span className="sr-only">Email address</span>
          <input
            type="email"
            name="email"
            required
            placeholder="Enter your email"
            autoComplete="email"
            aria-invalid={state?.message && !state.success ? true : undefined}
            className="h-[52px] w-full rounded-full border border-sg-200 bg-white px-6 text-[16px] leading-[1.6] text-sg-950 outline-none placeholder:text-sg-400 focus:border-persian/60 focus:ring-2 focus:ring-persian/10 aria-[invalid=true]:border-red-500"
          />
        </label>
        <SubmitButton
          className="h-[46px] w-[104px] shrink-0 rounded-[24px] bg-electric text-[16px] leading-[1.2] font-medium text-sg-950 transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60 sm:text-[18px]"
          pendingLabel="…"
        >
          Subscribe
        </SubmitButton>
      </form>
      {state?.message ? (
        <p
          role={state.success ? "status" : "alert"}
          className={`text-[13px] leading-[1.5] ${state.success ? "text-emerald-700" : "text-red-600"}`}
        >
          {state.message}
        </p>
      ) : (
        <p className="text-[12px] leading-[1.6] text-sg-950">
          By subscribing, you agree to our Privacy Policy and consent to receive
          updates from our company.
        </p>
      )}
    </div>
  );
}
