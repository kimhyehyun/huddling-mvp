import "server-only";

// 오늘 날짜를 한국 시간(Asia/Seoul) 기준 "YYYY-MM-DD"로 돌려줘요 (decisions 10).
// 서버(Vercel)는 다른 나라 시간을 쓸 수 있어서, 시간대를 꼭 정해서 계산해요.
// 사용자 기기 시간은 받지 않아요.
export function todayInSeoul(): string {
  // en-CA 형식이 "2026-12-13"처럼 나와서 DB의 date 칸에 바로 넣을 수 있어요.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// 홈 맨 위에 보일 오늘 날짜: "12월 23일(수)" (한국 시간 기준)
export function todayLabel(): string {
  const now = new Date();
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul",
      ...options,
    }).format(now);
  return `${part({ month: "long", day: "numeric" })}(${part({ weekday: "short" })})`;
}
