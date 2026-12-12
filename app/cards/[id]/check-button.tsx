"use client";

import { useActionState } from "react";
import { toggleToday, type CheckState } from "./actions";

const initialState: CheckState = { message: "" };

// 카드 아래 큰 [오늘 했어요] 버튼 (PRD 핵심 흐름 3단계, 지킬 것 3).
// doneToday: 오늘 이미 체크했는지 (서버가 읽어서 넘겨줘요)
export function CheckButton({
  exerciseId,
  doneToday,
}: {
  exerciseId: string;
  doneToday: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    toggleToday.bind(null, exerciseId),
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <button
        type="submit"
        disabled={pending} // 처리 중에는 막아서 두 번 눌림을 막아요
        className={
          doneToday
            ? "rounded border-2 border-black bg-white px-4 py-5 text-xl font-semibold disabled:opacity-50"
            : "rounded bg-black px-4 py-5 text-xl font-semibold text-white disabled:opacity-50"
        }
      >
        {pending
          ? "저장 중…"
          : doneToday
            ? "✓ 오늘 했어요 (누르면 취소)"
            : "오늘 했어요"}
      </button>
      {state.message && (
        <p aria-live="polite" className="text-red-600">
          {state.message}
        </p>
      )}
    </form>
  );
}
