"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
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
    // 설명을 끝까지 내리지 않아도 누를 수 있게 화면 아래에 붙어 있어요 (docs/design.md 4-5)
    <form
      action={formAction}
      className="sticky bottom-0 -mx-5 -mb-6 flex flex-col gap-2 border-t border-border bg-background px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
    >
      {doneToday ? (
        // 체크한 뒤: 완료 표시(주색) + [취소] 글자 버튼. 누르면 하는 일은 같아요 (다시 누르면 취소)
        <>
          <p
            aria-live="polite"
            className="flex h-14 items-center justify-center rounded-lg bg-primary text-button text-primary-foreground"
          >
            ✓ 오늘 했어요
          </p>
          <Button
            type="submit"
            variant="ghost"
            disabled={pending}
            className="h-12 text-button text-muted-foreground"
          >
            {pending ? "취소 중…" : "취소"}
          </Button>
        </>
      ) : (
        <Button
          type="submit"
          disabled={pending} // 처리 중에는 막아서 두 번 눌림을 막아요
          className="h-14 w-full text-button"
        >
          {pending ? "저장 중…" : "오늘 했어요"}
        </Button>
      )}
      {state.message && (
        <p aria-live="polite" className="text-caption text-destructive">
          {state.message}
        </p>
      )}
    </form>
  );
}
