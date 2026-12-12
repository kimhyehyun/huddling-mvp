import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ALL_PARTS,
  isPartFilter,
  partFilterLabel,
  type PartFilter,
} from "@/lib/body-parts";
import { byLongestAgo, daysSince, lastDoneLabel } from "@/lib/last-done";

// 부위별 운동 목록 (/parts/legs, /parts/all 등).
// 주소 값(params)과 쿠키를 읽으므로 <Suspense> 안에서 처리해요 (cacheComponents 규칙).
export default function PartPage({ params }: PageProps<"/parts/[part]">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 p-6">
      <Link href="/" className="underline">
        ← 홈
      </Link>
      <Suspense fallback={<p className="text-lg">불러오는 중…</p>}>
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
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // 3) 내 카드 읽기. RLS 때문에 내 카드만 와요. 이름 순.
  const exercises = await readExercises(supabase, part);

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">{partFilterLabel(part)}</h1>

      {exercises === null && (
        <p className="text-red-600">카드를 읽지 못했어요.</p>
      )}

      {exercises?.length === 0 && (
        <div className="flex flex-col gap-4">
          <p className="text-lg">이 부위에 적은 카드가 없어요</p>
          <Link
            href="/cards/new"
            className="rounded bg-black px-4 py-3 text-center text-lg text-white"
          >
            카드 적기
          </Link>
        </div>
      )}

      {exercises && exercises.length > 0 && (
        <ul className="flex flex-col divide-y divide-gray-300 border-y border-gray-300">
          {exercises.map((exercise) => (
            // 누르면 카드 보기로 가요. from: [목록으로]가 이 목록으로 돌아오게
            <li key={exercise.id}>
              <Link
                href={`/cards/${exercise.id}?from=${part}`}
                className="flex items-center justify-between gap-3 py-4"
              >
                <span className="text-xl">{exercise.name}</span>
                {/* 마지막으로 한 날 (S6, 지킬 것 1) */}
                <span className="shrink-0 text-lg text-gray-600">
                  {lastDoneLabel(exercise.days)}
                </span>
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
