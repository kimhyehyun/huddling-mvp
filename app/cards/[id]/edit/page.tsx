import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/loading";
import { createClient } from "@/lib/supabase/server";
import { CardForm } from "../../new/card-form";

// 카드 번호(uuid) 모양인지 확인. 모양이 다르면 DB에 묻지 않고 "찾을 수 없어요".
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 카드 고치기 (/cards/[id]/edit) — S8.
// 다음 회차에 같은 운동을 다시 배우면 설명 끝에 날짜와 함께 덧붙여요 (decisions 7).
// 주소 값과 쿠키를 읽으므로 <Suspense> 안에서 처리해요 (cacheComponents 규칙).
export default function EditCardPage({ params }: PageProps<"/cards/[id]/edit">) {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-5 py-6">
      {/* 뒤로 가기 → 제목 순서 (docs/design.md 4-1). 읽는 동안에는 자리만 비워 둬요 */}
      <Suspense fallback={<div className="h-12" />}>
        {params.then(({ id }) => (
          <Button
            render={<Link href={`/cards/${id}`} />}
            nativeButton={false}
            variant="ghost"
            className="h-12 self-start px-2 text-button text-muted-foreground"
          >
            ← 취소
          </Button>
        ))}
      </Suspense>
      <h1 className="text-title">카드 고치기</h1>
      <Suspense fallback={<Loading label="불러오는 중…" />}>
        {params.then(({ id }) => (
          <EditForm id={id} />
        ))}
      </Suspense>
    </main>
  );
}

async function EditForm({ id }: { id: string }) {
  if (!UUID.test(id)) notFound();

  // 로그인 확인 (proxy가 먼저 막지만 한 번 더)
  // 요청이 올 때마다 그린다고 먼저 알려요 (로그인 확인 도구가 현재 시각을 읽어서, 없으면 Date.now() 오류)
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // 내 카드 1장. 남의 카드는 RLS 때문에 결과가 없어요 → "카드를 찾을 수 없어요"
  const { data: card, error } = await supabase
    .from("exercises")
    .select("id, name, body_parts, description, caution, photo_path")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[editCard]", error.code, error.message);
    return <p className="text-body text-destructive">카드를 불러오지 못했어요</p>;
  }
  if (!card) notFound();

  return (
    <CardForm
      exerciseId={card.id}
      initialValues={{
        name: card.name,
        bodyParts: card.body_parts,
        description: card.description ?? "",
        caution: card.caution ?? "",
      }}
      hasPhoto={Boolean(card.photo_path)}
    />
  );
}
