"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BODY_PARTS } from "@/lib/body-parts";
import { createExercise, type CardFormState } from "../actions";

const initialState: CardFormState = {
  message: "",
  values: { name: "", bodyParts: [], description: "", caution: "" },
};

// 카드 적기 폼. 오류가 나면 문구를 보이고, 적은 내용은 그대로 남겨요.
export function CardForm() {
  const [state, formAction, pending] = useActionState(
    createExercise,
    initialState,
  );
  const { values } = state;

  return (
    // key: 오류로 돌아올 때마다 폼을 다시 그려서, 적은 내용을 다시 채워요
    <form
      key={JSON.stringify(values)}
      action={formAction}
      className="flex w-full flex-col gap-5"
    >
      <label className="flex flex-col gap-1 text-lg">
        운동 이름 (필수)
        <input
          name="name"
          defaultValue={values.name}
          className="rounded border border-gray-400 px-3 py-2"
        />
      </label>

      <fieldset className="flex flex-col gap-2 text-lg">
        <legend className="mb-1">부위 (하나 이상)</legend>
        <div className="grid grid-cols-2 gap-2">
          {BODY_PARTS.map((part) => (
            <label key={part.value} className="flex items-center gap-2">
              <input
                type="checkbox"
                name="body_parts"
                value={part.value}
                defaultChecked={values.bodyParts.includes(part.value)}
                className="h-5 w-5"
              />
              {part.label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1 text-lg">
        동작 설명
        <textarea
          name="description"
          rows={4}
          defaultValue={values.description}
          className="rounded border border-gray-400 px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-lg">
        주의할 점
        <textarea
          name="caution"
          rows={3}
          defaultValue={values.caution}
          className="rounded border border-gray-400 px-3 py-2"
        />
      </label>

      {state.message && (
        <p aria-live="polite" className="text-red-600">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-4 py-3 text-lg text-white disabled:opacity-50"
      >
        {pending ? "저장 중…" : "저장"}
      </button>

      <Link href="/" className="text-center underline">
        홈으로
      </Link>
    </form>
  );
}
