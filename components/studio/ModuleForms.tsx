"use client";

import { useActionState } from "react";
import {
  createModuleAction,
  updateModuleAction,
  type StudioFormState,
} from "@/lib/actions/studio";
import { FieldError, FormMessage } from "@/components/ui/FormFeedback";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { inputClass, primaryButtonClass, textareaClass } from "@/lib/ui/styles";

export function AddModuleForm({ courseId }: { courseId: string }) {
  const [state, action] = useActionState<StudioFormState, FormData>(
    createModuleAction.bind(null, courseId),
    undefined,
  );
  return (
    <form
      action={action}
      className="flex flex-col gap-3 rounded-2xl border border-dashed border-sg-300 bg-sg-50/60 p-4"
    >
      <FormMessage message={state?.message} tone={state?.success ? "success" : "error"} />
      <input name="title" placeholder="New module title" className={inputClass} required />
      <FieldError message={state?.errors?.title} />
      <textarea name="description" placeholder="Module description (optional)" className={textareaClass} />
      <SubmitButton className={`${primaryButtonClass} w-fit`} pendingLabel="Adding…">
        Add module
      </SubmitButton>
    </form>
  );
}

export function EditModuleForm({
  moduleId,
  courseId,
  title,
  description,
}: {
  moduleId: string;
  courseId: string;
  title: string;
  description: string;
}) {
  const [state, action] = useActionState<StudioFormState, FormData>(
    updateModuleAction.bind(null, moduleId, courseId),
    undefined,
  );
  return (
    <form action={action} className="flex flex-col gap-3">
      <FormMessage message={state?.message} tone={state?.success ? "success" : "error"} />
      <input name="title" defaultValue={title} className={inputClass} aria-label="Module title" />
      <FieldError message={state?.errors?.title} />
      <textarea
        name="description"
        defaultValue={description}
        placeholder="Module description"
        className={textareaClass}
        aria-label="Module description"
      />
      <SubmitButton className={`${primaryButtonClass} w-fit`} pendingLabel="Saving…">
        Save module
      </SubmitButton>
    </form>
  );
}
