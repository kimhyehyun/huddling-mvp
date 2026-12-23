import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/loading";
import { createClient } from "@/lib/supabase/server";
import {
  ALL_PARTS,
  BODY_PARTS,
  isPartFilter,
} from "@/lib/body-parts";
import { todayInSeoul } from "@/lib/today";
import { CheckButton } from "./check-button";

// 카드 번호(uuid) 모양인지 확인. 모양이 다르면 DB에 묻지 않고 "찾을 수 없어요".
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 운동 카드 보기 (/cards/[id]?from=legs).
// 주소 값과 쿠키를 읽으므로 <Suspense> 안에서 처리해요 (cacheComponents 규칙).
export default function CardPage({
  params,
  searchParams,
}: PageProps<"/cards/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-6 px-5 py-6">
      <Suspense fallback={<Loading label="불러오는 중…" />}>
        {Promise.all([params, searchParams]).then(([{ id }, { from }]) => (
          <CardDetail id={id} from={typeof from === "string" ? from : ""} />
        ))}
      </Suspense>
    </main>
  );
}

async function CardDetail({ id, from }: { id: string; from: string }) {
  if (!UUID.test(id)) notFound();

  // 로그인 확인 (proxy가 먼저 막지만 한 번 더)
  // 요청이 올 때마다 그린다고 먼저 알려요 (로그인 확인 도구가 현재 시각을 읽어서, 없으면 Date.now() 오류)
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // 내 카드 1장 읽기. 남의 카드는 RLS 때문에 결과가 없어요 → "찾을 수 없어요"
  const { data: card, error } = await supabase
    .from("exercises")
    .select("id, name, body_parts, description, caution, photo_path")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[readCard]", error.code, error.message);
    return <p className="text-body text-destructive">카드를 불러오지 못했어요</p>;
  }
  if (!card) notFound();

  // 오늘(한국 날짜) 이 카드를 체크했는지 (S5)
  const { data: todayLog } = await supabase
    .from("workout_logs")
    .select("id")
    .eq("exercise_id", card.id)
    .eq("done_on", todayInSeoul())
    .maybeSingle();

  // [목록으로]: 넘어온 목록으로, 모르면 전체 보기로
  const backTo = isPartFilter(from) ? from : ALL_PARTS;
  const partLabels = BODY_PARTS.filter((p) =>
    card.body_parts.includes(p.value),
  ).map((p) => p.label);

  return (
    <article className="flex flex-col gap-6">
      <div className="-mb-2 flex items-center justify-between">
        <Button
          render={<Link href={`/parts/${backTo}`} />}
          nativeButton={false}
          variant="ghost"
          className="h-12 px-2 text-button text-muted-foreground"
        >
          ← 목록으로
        </Button>
        {/* 카드 고치기 (S8) */}
        <Button
          render={<Link href={`/cards/${card.id}/edit`} />}
          nativeButton={false}
          variant="ghost"
          className="h-12 px-2 text-button text-muted-foreground"
        >
          고치기
        </Button>
      </div>

      {/* 순서: 이름 → 사진 → 주의할 점 → 설명 → 버튼 (docs/design.md 4-5) */}
      <header className="flex flex-col gap-2">
        <h1 className="text-title">{card.name}</h1>
        <div className="flex items-center gap-2">
          <p className="text-caption text-muted-foreground">
            {partLabels.join(" · ")}
          </p>
          {todayLog && (
            <Badge variant="done" className="h-7 px-3 text-caption">
              ✓ 오늘
            </Badge>
          )}
        </div>
      </header>

      {/* 사진 (S7). 주소를 열 때마다 서버가 내 카드인지 확인해요. 없으면 안 보여요. */}
      {card.photo_path && (
        // next/image는 로그인 쿠키 없이 사진을 가져와서 못 써요. 그래서 기본 img를 써요.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/cards/${card.id}/photo`}
          alt={`${card.name} 동작 사진`}
          className="aspect-[4/3] w-full rounded-lg bg-secondary object-cover"
        />
      )}

      {/* 비어 있는 칸은 보이지 않아요 (decisions 4) */}
      {card.caution && (
        <section className="flex flex-col gap-1 rounded-lg border-l-4 border-destructive bg-caution-bg p-4">
          <h2 className="text-heading text-destructive">주의할 점</h2>
          <p className="whitespace-pre-wrap text-body text-destructive">
            {card.caution}
          </p>
        </section>
      )}

      {card.description && (
        <section className="flex flex-col gap-1">
          <h2 className="text-heading">동작 설명</h2>
          <p className="whitespace-pre-wrap text-body">{card.description}</p>
        </section>
      )}

      {/* 카드 아래 큰 버튼 (S5) */}
      <CheckButton exerciseId={card.id} doneToday={Boolean(todayLog)} />
    </article>
  );
}
