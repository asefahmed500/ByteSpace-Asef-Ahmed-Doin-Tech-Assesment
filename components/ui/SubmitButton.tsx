"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  pendingLabel = "Please wait…",
  className,
  formAction,
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  className: string;
  formAction?: (formData: FormData) => void;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
      formAction={formAction}
      aria-busy={pending}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
