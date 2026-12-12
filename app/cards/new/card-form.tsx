"use client";

import Link from "next/link";
import { useActionState, useState, type FormEvent } from "react";
import { BODY_PARTS } from "@/lib/body-parts";
import { PHOTO_ACCEPT, MAX_PHOTO_LABEL, photoProblem } from "@/lib/photos";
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
  // 보내기 전에 브라우저에서 찾은 사진 문제 (큰 사진은 서버로 보내지도 않아요)
  const [photoMessage, setPhotoMessage] = useState("");

  function checkPhoto(event: FormEvent<HTMLFormElement>) {
    const photo = new FormData(event.currentTarget).get("photo");
    const problem =
      photo instanceof File && photo.size > 0 ? photoProblem(photo) : "";
    setPhotoMessage(problem);
    if (problem) event.preventDefault(); // 저장하지 않아요
  }

  const message = photoMessage || state.message;

  return (
    // key: 오류로 돌아올 때마다 폼을 다시 그려서, 적은 내용을 다시 채워요
    <form
      key={JSON.stringify(values)}
      action={formAction}
      onSubmit={checkPhoto}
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

      <label className="flex flex-col gap-1 text-lg">
        사진 (1장, {MAX_PHOTO_LABEL} 이하, 비워도 됨)
        <input
          type="file"
          name="photo"
          accept={PHOTO_ACCEPT}
          className="text-base"
        />
        <span className="text-sm text-gray-600">
          저장하다 오류가 나면 사진은 다시 골라 주세요.
        </span>
      </label>

      {message && (
        <p aria-live="polite" className="text-red-600">
          {message}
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
