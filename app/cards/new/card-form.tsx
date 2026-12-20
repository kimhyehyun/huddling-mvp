"use client";

import Link from "next/link";
import { useActionState, useState, type FormEvent } from "react";
import { BODY_PARTS } from "@/lib/body-parts";
import { PHOTO_ACCEPT, MAX_PHOTO_LABEL, photoProblem } from "@/lib/photos";
import {
  createExercise,
  updateExercise,
  type CardFormField,
  type CardFormState,
} from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// 여러 줄 입력칸. shadcn Input과 같은 모양으로 맞췄어요 (docs/design.md 3-4)
const TEXTAREA =
  "min-h-[120px] rounded-lg border border-input bg-input/30 px-3 py-2 text-body outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const EMPTY: CardFormState["values"] = {
  name: "",
  bodyParts: [],
  description: "",
  caution: "",
};

type Props = {
  // 있으면 고치기(S8), 없으면 새 카드 적기(S2)
  exerciseId?: string;
  // 고치기: 지금 카드 값을 미리 채워요
  initialValues?: CardFormState["values"];
  // 고치기: 이미 사진이 있는지 (안내 문구만 바뀌어요)
  hasPhoto?: boolean;
  // 아래 글자 버튼이 돌아갈 곳
  cancelHref?: string;
};

// 카드 적기·고치기 폼. 오류가 나면 문구를 보이고, 적은 내용은 그대로 남겨요.
export function CardForm({
  exerciseId,
  initialValues = EMPTY,
  hasPhoto = false,
  cancelHref = "/",
}: Props) {
  const isEdit = Boolean(exerciseId);
  const [state, formAction, pending] = useActionState(
    exerciseId ? updateExercise.bind(null, exerciseId) : createExercise,
    { message: "", values: initialValues },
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

  // 오류가 난 칸 (브라우저에서 찾은 사진 문제가 먼저)
  const field: CardFormField | undefined = photoMessage ? "photo" : state.field;
  const message = photoMessage || state.message;
  // 칸 아래에 보일 문구 / [저장] 위에 보일 문구 (칸과 상관없는 오류)
  const fieldMessage = (name: CardFormField) =>
    field === name ? message : "";
  const formMessage = field ? "" : message;

  return (
    // key: 오류로 돌아올 때마다 폼을 다시 그려서, 적은 내용을 다시 채워요
    <form
      key={JSON.stringify(values)}
      action={formAction}
      onSubmit={checkPhoto}
      className="flex w-full flex-col gap-5"
    >
      <label className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">운동 이름 (필수)</span>
        <Input
          name="name"
          defaultValue={values.name}
          aria-invalid={field === "name" || undefined}
          aria-describedby={field === "name" ? "name-error" : undefined}
          className="h-12 text-body"
        />
        <FieldError id="name-error" message={fieldMessage("name")} />
      </label>

      <fieldset
        aria-invalid={field === "body_parts" || undefined}
        aria-describedby={field === "body_parts" ? "body-parts-error" : undefined}
        className="group/parts flex flex-col gap-2"
      >
        <legend className="mb-1 text-caption text-muted-foreground">
          부위 (하나 이상)
        </legend>
        {/* 고른 부위만 주색 바탕 (주색 쓰는 곳: 선택된 것) */}
        <div className="grid grid-cols-2 gap-2">
          {BODY_PARTS.map((part) => (
            <label
              key={part.value}
              className="flex h-14 cursor-pointer items-center justify-center rounded-lg border border-transparent bg-secondary text-item group-aria-invalid/parts:border-destructive text-secondary-foreground has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="checkbox"
                name="body_parts"
                value={part.value}
                defaultChecked={values.bodyParts.includes(part.value)}
                className="sr-only"
              />
              {part.label}
            </label>
          ))}
        </div>
        <FieldError id="body-parts-error" message={fieldMessage("body_parts")} />
      </fieldset>

      <label className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">동작 설명</span>
        <textarea
          name="description"
          rows={4}
          defaultValue={values.description}
          className={TEXTAREA}
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">주의할 점</span>
        <textarea
          name="caution"
          rows={3}
          defaultValue={values.caution}
          className={TEXTAREA}
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">
          {hasPhoto
            ? `사진 바꾸기 (${MAX_PHOTO_LABEL} 이하, 비워 두면 지금 사진 그대로)`
            : `사진 (1장, ${MAX_PHOTO_LABEL} 이하, 비워도 됨)`}
        </span>
        <input
          type="file"
          name="photo"
          accept={PHOTO_ACCEPT}
          aria-invalid={field === "photo" || undefined}
          aria-describedby={field === "photo" ? "photo-error" : undefined}
          className="text-body text-muted-foreground file:mr-3 file:h-12 file:rounded-lg file:border-0 file:bg-secondary file:px-4 file:text-button file:text-secondary-foreground aria-invalid:file:outline aria-invalid:file:outline-1 aria-invalid:file:outline-destructive"
        />
        <FieldError id="photo-error" message={fieldMessage("photo")} />
        <span className="text-caption text-muted-foreground">
          저장하다 오류가 나면 사진은 다시 골라 주세요.
        </span>
      </label>

      {formMessage && (
        <p aria-live="polite" className="text-caption text-destructive">
          {formMessage}
        </p>
      )}

      <Button type="submit" disabled={pending} className="h-14 w-full text-button">
        {pending ? "저장 중…" : "저장"}
      </Button>

      <Button
        render={<Link href={cancelHref} />}
        nativeButton={false}
        variant="ghost"
        className="h-12 text-button text-muted-foreground"
      >
        {isEdit ? "취소" : "홈으로"}
      </Button>
    </form>
  );
}

// 칸 바로 아래 오류 문구 (design.md 3-4)
function FieldError({ id, message }: { id: string; message: string }) {
  if (!message) return null;
  return (
    <p id={id} aria-live="polite" className="text-caption text-destructive">
      {message}
    </p>
  );
}
