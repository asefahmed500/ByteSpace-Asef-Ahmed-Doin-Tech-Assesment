"use client";

import Image from "next/image";
import { useActionState } from "react";

import { updateProfileAction, type AccountFormState } from "@/lib/actions/account";
import { FieldError, FormMessage } from "@/components/ui/FormFeedback";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { AVATAR_CHOICES } from "@/lib/constants";
import { inputClass, labelClass, primaryButtonClass, textareaClass } from "@/lib/ui/styles";

export function ProfileForm({
  user,
}: {
  user: { name: string; headline: string; bio: string; avatar: string };
}) {
  const [state, action] = useActionState<AccountFormState, FormData>(
    updateProfileAction,
    undefined,
  );

  return (
    <form
      action={action}
      className="flex flex-col gap-5 rounded-[24px] border border-sg-200 bg-white p-6"
    >
      <h2 className="font-poppins text-[20px] font-semibold text-sg-950">Profile</h2>
      <FormMessage message={state?.message} tone={state?.success ? "success" : "error"} />

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Display name</span>
        <input name="name" defaultValue={user.name} className={inputClass} />
        <FieldError message={state?.errors?.name} />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Headline</span>
        <input
          name="headline"
          defaultValue={user.headline}
          placeholder="e.g. UI/UX designer"
          className={inputClass}
        />
        <FieldError message={state?.errors?.headline} />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Bio</span>
        <textarea name="bio" defaultValue={user.bio} className={textareaClass} />
        <FieldError message={state?.errors?.bio} />
      </label>

      <fieldset className="flex flex-col gap-3">
        <legend className={labelClass}>Avatar</legend>
        <div className="flex flex-wrap gap-3">
          {AVATAR_CHOICES.map((avatar) => (
            <label
              key={avatar}
              className="cursor-pointer rounded-full border-2 border-transparent has-[:checked]:border-persian has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-persian"
            >
              <input
                type="radio"
                name="avatar"
                value={avatar}
                defaultChecked={user.avatar === avatar}
                className="sr-only"
              />
              <Image src={avatar} alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
            </label>
          ))}
        </div>
      </fieldset>

      <SubmitButton className={`${primaryButtonClass} w-fit`} pendingLabel="Saving…">
        Save profile
      </SubmitButton>
    </form>
  );
}
