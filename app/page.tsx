import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/loading";
import { createClient } from "@/lib/supabase/server";
import { ALL_PARTS, BODY_PARTS } from "@/lib/body-parts";
import { signOut } from "./auth/actions";

// 로그인한 사람과 내 카드 수를 읽어요. 쿠키를 읽으므로 <Suspense> 안에서만 써요 (cacheComponents 규칙).
async function HomeContent() {
  // 요청이 올 때마다 그린다고 먼저 알려요. 로그인 확인 도구가 현재 시각(Date.now)을 읽어서,
  // 이 줄이 없으면 Next.js가 "미리 그리는 중에 시각을 읽었다"는 오류를 내요.
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // proxy가 먼저 막지만, 화면에서도 한 번 더 확인해요.
  if (!user) redirect("/login");

  // 카드가 0장인지만 알면 돼요 (RLS 때문에 내 카드만 세어져요).
  const { count, error } = await supabase
    .from("exercises")
    .select("*", { count: "exact", head: true });

  return (
    <div className="flex w-full flex-col gap-6">
      {error && (
        <p className="text-body text-destructive">카드를 불러오지 못했어요</p>
      )}
      {!error && count === 0 && (
        <div className="flex flex-col gap-1 text-center">
          <p className="text-heading">아직 카드가 없어요</p>
          <p className="text-body text-muted-foreground">
            PT에서 배운 운동을 적어 보세요
          </p>
        </div>
      )}

      {/* 부위 7개 + 전체 보기 (decisions 6, 15) */}
      <nav className="grid grid-cols-2 gap-2">
        {BODY_PARTS.map((part) => (
          <Link
            key={part.value}
            href={`/parts/${part.value}`}
            className="flex h-16 items-center justify-center rounded-lg bg-secondary text-item text-secondary-foreground active:brightness-90"
          >
            {part.label}
          </Link>
        ))}
        <Link
          href={`/parts/${ALL_PARTS}`}
          className="flex h-16 items-center justify-center rounded-lg bg-secondary text-item text-secondary-foreground active:brightness-90"
        >
          전체 보기
        </Link>
      </nav>

      {/* 이 화면의 핵심 버튼 1개 */}
      <Button
        render={<Link href="/cards/new" />}
        nativeButton={false}
        className="h-14 w-full text-button"
      >
        카드 적기
      </Button>

      <div className="flex flex-col items-center gap-1">
        <p className="text-caption text-muted-foreground">{user.email}</p>
        <form action={signOut}>
          <Button
            type="submit"
            variant="ghost"
            className="h-12 text-button text-muted-foreground"
          >
            로그아웃
          </Button>
        </form>
      </div>
    </div>
  );
}

// 홈: 부위를 골라 운동 목록으로 가요 (S3).
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-6 px-5 py-6">
      <h1 className="text-title">운동복습핏</h1>
      <Suspense fallback={<Loading label="확인 중…" />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}
