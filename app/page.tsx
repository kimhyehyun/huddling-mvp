import { Suspense } from "react";
import { connection } from "next/server";

// S0 연결 확인용 화면 (확인이 끝나면 S1에서 지워요)
async function checkSupabase(): Promise<"ok" | "no-env" | "fail"> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return "no-env";

  try {
    // 로그인 설정 주소에 공개용 키로 물어봐요. 주소와 키가 맞으면 200이 와요.
    const res = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: key },
      cache: "no-store",
    });
    return res.ok ? "ok" : "fail";
  } catch {
    return "fail";
  }
}

async function SupabaseStatus() {
  await connection(); // 접속할 때마다 새로 확인해요
  const status = await checkSupabase();

  const message = {
    ok: "✅ Supabase 연결됨",
    "no-env": "⚠️ 환경 변수가 없어요 (.env.local 또는 Vercel 설정 확인)",
    fail: "❌ Supabase 연결 실패 (주소나 키 확인)",
  }[status];

  return <p className="text-center text-lg">{message}</p>;
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-center text-3xl font-semibold tracking-tight">
        운동복습핏
      </h1>
      <Suspense fallback={<p className="text-center text-lg">확인 중…</p>}>
        <SupabaseStatus />
      </Suspense>
    </main>
  );
}
