import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Loading } from "@/components/loading";
import { createClient } from "@/lib/supabase/server";
import {
  ALL_PARTS,
  isPartFilter,
  partFilterLabel,
  type PartFilter,
} from "@/lib/body-parts";
import { byLongestAgo, daysSince } from "@/lib/last-done";
import { Button } from "@/components/ui/button";
import { DaysBadge } from "@/components/days-badge";

// 부위별 운동 목록 (/parts/legs, /parts/all 등).
// 주소 값(params)과 쿠키를 읽으므로 <Suspense> 안에서 처리해요 (cacheComponents 규칙).
export default function PartPage({ params }: PageProps<"/parts/[part]">) {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-5 py-6">
      <Button
        render={<Link href="/" />}
        nativeButton={false}
        variant="ghost"
        className="h-12 self-start px-2 text-button text-muted-foreground"
      >
        ← 홈
      </Button>
      <Suspense fallback={<Loading label="불러오는 중…" />}>
        {params.then(({ part }) => (
          <PartList part={part} />
        ))}
      </Suspense>
    </main>
  );
}

async function PartList({ part }: { part: string }) {
  // 1) 주소의 부위 값 확인: 7개 + all 이 아니면 "찾을 수 없어요"
  if (!isPartFilter(part)) notFound();

  // 2) 로그인 확인 (proxy가 먼저 막지만 한 번 더)
  // 요청이 올 때마다 그린다고 먼저 알려요 (로그인 확인 도구가 현재 시각을 읽어서, 없으면 Date.now() 오류)
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // 3) 내 카드 읽기. RLS 때문에 내 카드만 와요. 이름 순.
  const exercises = await readExercises(supabase, part);

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-title">{partFilterLabel(part)}</h1>

      {exercises === null && (
        <p className="text-body text-destructive">카드를 불러오지 못했어요</p>
      )}

      {exercises?.length === 0 && (
        <div className="flex flex-col gap-4 py-8 text-center">
          <p className="text-heading">이 부위에 적은 카드가 없어요</p>
          <Button
            render={<Link href="/cards/new" />}
            nativeButton={false}
            className="h-14 w-full text-button"
          >
            카드 적기
          </Button>
        </div>
      )}

      {exercises && exercises.length > 0 && (
        <ul className="flex flex-col divide-y divide-border border-y border-border">
          {exercises.map((exercise) => (
            // 누르면 카드 보기로 가요. from: [목록으로]가 이 목록으로 돌아오게
            <li key={exercise.id}>
              <Link
                href={`/cards/${exercise.id}?from=${part}`}
                className="flex min-h-14 items-center justify-between gap-3 px-1 py-3 active:bg-secondary"
              >
                <span className="text-item">{exercise.name}</span>
                {/* 마지막으로 한 날 (S6, 지킬 것 1) */}
                <DaysBadge days={exercise.days} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

type Supabase = Awaited<ReturnType<typeof createClient>>;

// 내 카드 + 카드마다 가장 늦은 체크 날짜 1개를 읽어서, 마지막으로 한 날 순서로 돌려줘요 (S6).
// RLS 때문에 내 카드·내 기록만 와요.
async function readExercises(supabase: Supabase, part: PartFilter) {
  let query = supabase
    .from("exercises")
    .select("id, name, workout_logs(done_on)")
    .order("done_on", { referencedTable: "workout_logs", ascending: false })
    .limit(1, { referencedTable: "workout_logs" });

  // 전체 보기가 아니면, body_parts 목록에 그 부위가 들어 있는 카드만
  if (part !== ALL_PARTS) {
    query = query.contains("body_parts", [part]);
  }

  const { data, error } = await query;
  if (error) {
    console.error("[readExercises]", error.code, error.message);
    return null;
  }

  return data
    .map((row) => ({
      id: row.id as string,
      name: row.name as string,
      days: daysSince(
        (row.workout_logs as { done_on: string }[])[0]?.done_on ?? null,
      ),
    }))
    .sort(byLongestAgo);
}
