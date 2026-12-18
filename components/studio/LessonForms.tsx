"use client";

import { useActionState } from "react";
import {
  createLessonAction,
  updateLessonAction,
  type StudioFormState,
} from "@/lib/actions/studio";
import { FieldError, FormMessage } from "@/components/ui/FormFeedback";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { inputClass, labelClass, primaryButtonClass, textareaClass } from "@/lib/ui/styles";
import type { LessonDTO } from "@/lib/services/courses";

function LessonFields({
  lesson,
  errors,
}: {
  lesson?: LessonDTO;
  errors?: Record<string, string>;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="flex flex-col gap-2 sm:col-span-2">
        <span className={labelClass}>Lesson title</span>
        <input name="title" defaultValue={lesson?.title} className={inputClass} />
        <FieldError message={errors?.title} />
      </label>
      <label className="flex flex-col gap-2 sm:col-span-2">
        <span className={labelClass}>Short description</span>
        <input name="description" defaultValue={lesson?.description} className={inputClass} />
      </label>
      <label className="flex flex-col gap-2 sm:col-span-2">
        <span className={labelClass}>Lesson content</span>
        <textarea name="content" defaultValue={lesson?.content} className={textareaClass} />
      </label>
      <label className="flex flex-col gap-2">
        <span className={labelClass}>Duration (minutes)</span>
        <input
          name="durationMinutes"
          type="number"
          min={1}
          max={600}
          defaultValue={lesson?.durationMinutes ?? 10}
          className={inputClass}
        />
        <FieldError message={errors?.durationMinutes} />
      </label>
      <label className="flex flex-col gap-2">
        <span className={labelClass}>Video URL (optional)</span>
        <input
          name="videoUrl"
          type="url"
          defaultValue={lesson?.videoUrl}
          placeholder="https://…"
          className={inputClass}
        />
        <FieldError message={errors?.videoUrl} />
      </label>
      <label className="flex items-center gap-2 text-[14px] font-medium text-sg-950">
        <input
          type="checkbox"
          name="isPreview"
          defaultChecked={lesson?.isPreview}
          className="size-4 accent-persian"
        />
        Free preview lesson
      </label>
    </div>
  );
}

export function AddLessonForm({ courseId, moduleId }: { courseId: string; moduleId: string }) {
  const [state, action] = useActionState<StudioFormState, FormData>(
    createLessonAction.bind(null, courseId, moduleId),
    undefined,
  );
  return (
    <details className="rounded-2xl border border-dashed border-sg-300 bg-sg-50/60 p-4">
      <summary className="cursor-pointer text-[15px] font-medium text-sg-950">
        + Add a lesson
      </summary>
      <form action={action} className="mt-4 flex flex-col gap-4">
        <FormMessage message={state?.message} tone={state?.success ? "success" : "error"} />
        <LessonFields errors={state?.errors} />
        <SubmitButton className={`${primaryButtonClass} w-fit`} pendingLabel="Adding…">
          Add lesson
        </SubmitButton>
      </form>
    </details>
  );
}

export function EditLessonForm({
  lesson,
  courseId,
}: {
  lesson: LessonDTO;
  courseId: string;
}) {
  const [state, action] = useActionState<StudioFormState, FormData>(
    updateLessonAction.bind(null, lesson.id, courseId),
    undefined,
  );
  return (
    <details className="rounded-xl border border-sg-200 p-3">
      <summary className="cursor-pointer text-[14px] font-medium text-sg-700">
        Edit lesson
      </summary>
      <form action={action} className="mt-3 flex flex-col gap-4">
        <FormMessage message={state?.message} tone={state?.success ? "success" : "error"} />
        <LessonFields lesson={lesson} errors={state?.errors} />
        <SubmitButton className={`${primaryButtonClass} w-fit`} pendingLabel="Saving…">
          Save lesson
        </SubmitButton>
      </form>
    </details>
  );
}
