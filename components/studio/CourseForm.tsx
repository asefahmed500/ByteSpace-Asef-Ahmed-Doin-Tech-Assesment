"use client";

import Image from "next/image";
import { useActionState } from "react";

import { createCourseAction, updateCourseAction, type StudioFormState } from "@/lib/actions/studio";
import { FieldError, FormMessage } from "@/components/ui/FormFeedback";
import { SubmitButton } from "@/components/ui/SubmitButton";
import {
  COURSE_CATEGORIES,
  COURSE_IMAGES,
  COURSE_LEVELS,
} from "@/lib/constants";
import type { CourseDetailDTO } from "@/lib/services/courses";
import { inputClass, labelClass, primaryButtonClass, selectClass, textareaClass } from "@/lib/ui/styles";

export function CourseForm({
  mode,
  course,
}: {
  mode: "create" | "edit";
  course?: CourseDetailDTO;
}) {
  const action =
    mode === "create" ? createCourseAction : updateCourseAction.bind(null, course!.id);
  const [state, formAction] = useActionState<StudioFormState, FormData>(action, undefined);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-6 rounded-[24px] border border-sg-200 bg-white p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-poppins text-[20px] font-semibold text-sg-950">
          {mode === "create" ? "Course details" : "Edit course details"}
        </h2>
        <SubmitButton className={primaryButtonClass} pendingLabel="Saving…">
          {mode === "create" ? "Create course" : "Save changes"}
        </SubmitButton>
      </div>

      <FormMessage message={state?.message} tone={state?.success ? "success" : "error"} />

      <div className="grid gap-5 md:grid-cols-2">
        <label className="flex flex-col gap-2 md:col-span-2">
          <span className={labelClass}>Title</span>
          <input
            name="title"
            defaultValue={course?.title}
            placeholder="e.g. Build Digital Asset: A Comprehensive Guide"
            aria-invalid={Boolean(state?.errors?.title) || undefined}
            className={inputClass}
          />
          <FieldError message={state?.errors?.title} />
        </label>

        <label className="flex flex-col gap-2 md:col-span-2">
          <span className={labelClass}>Subtitle</span>
          <input
            name="subtitle"
            defaultValue={course?.subtitle}
            placeholder="A short, punchy promise for the course"
            className={inputClass}
          />
          <FieldError message={state?.errors?.subtitle} />
        </label>

        <label className="flex flex-col gap-2 md:col-span-2">
          <span className={labelClass}>Description</span>
          <textarea
            name="description"
            defaultValue={course?.description}
            placeholder="What will learners get out of this course?"
            className={textareaClass}
          />
          <FieldError message={state?.errors?.description} />
        </label>

        <label className="flex flex-col gap-2">
          <span className={labelClass}>Category</span>
          <select name="category" defaultValue={course?.category ?? "Design"} className={selectClass}>
            {COURSE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <FieldError message={state?.errors?.category} />
        </label>

        <label className="flex flex-col gap-2">
          <span className={labelClass}>Level</span>
          <select name="level" defaultValue={course?.level ?? "Beginner"} className={selectClass}>
            {COURSE_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
          <FieldError message={state?.errors?.level} />
        </label>

        <label className="flex flex-col gap-2">
          <span className={labelClass}>Price (USD, 0 for free)</span>
          <input
            name="price"
            type="number"
            min={0}
            step="0.01"
            defaultValue={course ? (course.priceCents / 100).toFixed(2) : "25.00"}
            className={inputClass}
          />
          <FieldError message={state?.errors?.priceCents} />
        </label>

        <fieldset className="flex flex-col gap-3 md:col-span-2">
          <legend className={labelClass}>Cover image</legend>
          <div className="flex flex-wrap gap-3">
            {COURSE_IMAGES.map((image) => (
              <label
                key={image}
                className="group relative h-[92px] w-[132px] cursor-pointer overflow-hidden rounded-xl border-2 border-transparent bg-[#443131] has-[:checked]:border-persian has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-persian"
              >
                <input
                  type="radio"
                  name="image"
                  value={image}
                  defaultChecked={course ? course.image === image : image === COURSE_IMAGES[0]}
                  className="sr-only"
                />
                <Image src={image} alt="" fill sizes="132px" className="object-cover p-1" />
                <span className="absolute inset-x-0 bottom-0 hidden bg-persian py-1 text-center text-[10px] font-medium text-white group-has-[:checked]:block">
                  Selected
                </span>
              </label>
            ))}
          </div>
          <FieldError message={state?.errors?.image} />
        </fieldset>
      </div>
    </form>
  );
}
