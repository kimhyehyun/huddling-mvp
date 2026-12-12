"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { todayInSeoul } from "@/lib/today";

export type CheckState = { message: string };

// "오늘 했어요" 버튼. 오늘 기록이 없으면 넣고, 있으면 지워요 (decisions 12).
// 카드 번호만 받아요. 날짜는 서버가 한국 시간으로 정해요 (decisions 10, 13).
export async function toggleToday(
  exerciseId: string,
  // useActionState가 넘겨주는 이전 상태. 이 액션에서는 쓰지 않지만 자리는 있어야 해요.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _prev: CheckState,
): Promise<CheckState> {
  // 1) 로그인 확인
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // 2) 내 카드인지 확인 (남의 카드는 RLS 때문에 안 보여요)
  const { data: card } = await supabase
    .from("exercises")
    .select("id")
    .eq("id", exerciseId)
    .maybeSingle();
  if (!card) return { message: "카드를 찾을 수 없어요." };

  const today = todayInSeoul();

  // 3) 오늘 기록이 있으면 지우기(취소), 없으면 넣기(체크)
  const { data: existing, error: readError } = await supabase
    .from("workout_logs")
    .select("id")
    .eq("exercise_id", card.id)
    .eq("done_on", today)
    .maybeSingle();
  if (readError) return failed("read", readError);

  if (existing) {
    const { error } = await supabase
      .from("workout_logs")
      .delete()
      .eq("id", existing.id);
    if (error) return failed("delete", error);
  } else {
    const { error } = await supabase.from("workout_logs").insert({
      user_id: user.id,
      exercise_id: card.id,
      done_on: today,
    });
    // 23505 = 이미 오늘 기록이 있음 (거의 동시에 두 번 눌린 경우). 체크된 상태라 괜찮아요.
    if (error && error.code !== "23505") return failed("insert", error);
  }

  // 4) 지금 화면을 새로 그려서 버튼 모양을 바꿔요
  refresh();
  return { message: "" };
}

function failed(step: string, error: { code: string; message: string }) {
  // 원인을 찾으려고 오류 번호·문구만 서버 기록에 남겨요
  console.error(`[toggleToday:${step}]`, error.code, error.message);
  return { message: "저장하지 못했어요. 잠시 뒤 다시 해 주세요." };
}
