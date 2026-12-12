import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ALL_PARTS, BODY_PARTS } from "@/lib/body-parts";
import { signOut } from "./auth/actions";

// 로그인한 사람과 내 카드 수를 읽어요. 쿠키를 읽으므로 <Suspense> 안에서만 써요 (cacheComponents 규칙).
async function HomeContent() {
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
      {error && <p className="text-red-600">카드를 읽지 못했어요.</p>}
      {!error && count === 0 && (
        <p className="text-center text-xl">첫 카드를 적어 보세요</p>
      )}

      {/* 부위 7개 + 전체 보기 (decisions 6, 15) */}
      <nav className="grid grid-cols-2 gap-3">
        {BODY_PARTS.map((part) => (
          <Link
            key={part.value}
            href={`/parts/${part.value}`}
            className="rounded border border-gray-400 px-4 py-5 text-center text-xl"
          >
            {part.label}
          </Link>
        ))}
        <Link
          href={`/parts/${ALL_PARTS}`}
          className="rounded border border-gray-400 px-4 py-5 text-center text-xl"
        >
          전체 보기
        </Link>
      </nav>

      <Link
        href="/cards/new"
        className="rounded bg-black px-4 py-3 text-center text-lg text-white"
      >
        카드 적기
      </Link>

      <div className="flex flex-col items-center gap-2 text-gray-600">
        <p>로그인됨: {user.email}</p>
        <form action={signOut}>
          <button type="submit" className="underline">
            로그아웃
          </button>
        </form>
      </div>
    </div>
  );
}

// 홈: 부위를 골라 운동 목록으로 가요 (S3).
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center gap-6 p-6">
      <h1 className="text-3xl font-semibold">운동복습핏</h1>
      <Suspense fallback={<p className="text-lg">확인 중…</p>}>
        <HomeContent />
      </Suspense>
    </main>
  );
}
