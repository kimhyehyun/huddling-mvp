import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./auth/actions";

// 로그인한 사람을 읽어요. 쿠키를 읽으므로 <Suspense> 안에서만 써요 (cacheComponents 규칙).
async function CurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // proxy가 먼저 막지만, 화면에서도 한 번 더 확인해요.
  if (!user) redirect("/login");

  // 내 카드 수 (RLS 때문에 내 카드만 세어져요). S3에서 홈을 제대로 만들 때까지 확인용.
  const { count, error } = await supabase
    .from("exercises")
    .select("*", { count: "exact", head: true });

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-lg">로그인됨: {user.email}</p>
      {error ? (
        <p className="text-red-600">카드 수를 읽지 못했어요.</p>
      ) : (
        <p className="text-2xl font-semibold">내 카드 {count ?? 0}장</p>
      )}
      <Link
        href="/cards/new"
        className="rounded bg-black px-4 py-3 text-lg text-white"
      >
        카드 적기
      </Link>
      <form action={signOut}>
        <button
          type="submit"
          className="rounded border border-gray-400 px-4 py-2 text-lg"
        >
          로그아웃
        </button>
      </form>
    </div>
  );
}

// 홈. 부위 버튼 등은 S3에서 채워요.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-3xl font-semibold">운동복습핏</h1>
      <Suspense fallback={<p className="text-lg">확인 중…</p>}>
        <CurrentUser />
      </Suspense>
    </main>
  );
}
