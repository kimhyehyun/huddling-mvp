import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// 로그인 안 해도 열 수 있는 주소
const PUBLIC_PATHS = ["/login", "/signup"];

// 링크 공유 미리보기 이미지. 카카오톡·슬랙 같은 곳이 로그인 없이 가져가요.
const SHARE_IMAGE_PREFIXES = ["/opengraph-image", "/twitter-image"];

// 로그인 안 한 사람이 / 에 오면 보여 줄 랜딩 화면 (주소는 / 그대로)
const LANDING_PATH = "/welcome";

// 모든 요청 전에 실행돼요.
// 1) Supabase 로그인 쿠키를 새로 고쳐서 로그인이 유지되게 하고
// 2) 로그인 여부에 따라 /login 또는 / 로 보내요.
//    단, 로그인 안 한 사람의 / 는 랜딩을 보여 줘요.
// (화면을 막는 1차 확인이에요. 서버 액션과 화면에서도 로그인을 다시 확인해요.)
export async function proxy(request: NextRequest) {
  if (SHARE_IMAGE_PREFIXES.some((p) => request.nextUrl.pathname.startsWith(p))) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // getUser()는 Supabase에 물어봐서 로그인이 진짜인지 확인하고, 필요하면 쿠키를 새로 고쳐요.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.includes(pathname);

  // 처음 들어온 사람: 주소창은 / 그대로 두고 랜딩 화면을 보여 줘요
  if (!user && pathname === "/") {
    const rewrite = NextResponse.rewrite(new URL(LANDING_PATH, request.url));
    response.cookies.getAll().forEach((cookie) => rewrite.cookies.set(cookie));
    return rewrite;
  }

  if (!user && !isPublic) {
    return redirectKeepingCookies(request, response, "/login");
  }
  if (user && isPublic) {
    return redirectKeepingCookies(request, response, "/");
  }

  return response;
}

// 다른 주소로 보낼 때도 새로 고친 로그인 쿠키를 같이 넘겨요.
function redirectKeepingCookies(
  request: NextRequest,
  response: NextResponse,
  path: string,
) {
  const redirect = NextResponse.redirect(new URL(path, request.url));
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = {
  // 이미지·글꼴 같은 파일 요청에는 실행하지 않아요.
  matcher: [
    "/((?!_next/static|_next/image|_vercel/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
