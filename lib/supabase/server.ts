import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 서버(Server Component, Server Function)에서 Supabase를 쓸 때 부르는 함수.
// 공개용(publishable) 키만 사용해요. 관리자 키는 여기에 쓰지 않아요.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component에서는 쿠키를 쓸 수 없어요. 로그인 유지는 proxy.ts가 처리해요.
          }
        },
      },
    },
  );
}
