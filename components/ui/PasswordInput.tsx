"use client";

import { useState } from "react";

export function PasswordInput({
  id,
  name,
  placeholder = "********",
  autoComplete = "current-password",
  defaultValue,
  invalid,
}: {
  id: string;
  name: string;
  placeholder?: string;
  autoComplete?: string;
  defaultValue?: string;
  invalid?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        aria-invalid={invalid || undefined}
        className="h-[52px] w-full rounded-xl border border-sg-100 bg-white px-6 pr-16 text-[16px] leading-[1.6] text-sg-950 outline-none placeholder:text-sg-400 focus:border-persian/60 focus:ring-2 focus:ring-persian/10 aria-[invalid=true]:border-red-500 sm:text-[18px]"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-4 my-auto text-[13px] font-medium text-sg-400 hover:text-sg-700"
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}
