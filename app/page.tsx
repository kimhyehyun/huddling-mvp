import { AppTitle } from "@/components/app-title";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/loading";
import { Weather } from "@/components/weather";
import { WeekStrip } from "@/components/week-strip";
import { weekOf } from "@/lib/calendar";
import { createClient } from "@/lib/supabase/server";
import { ALL_PARTS, BODY_PARTS } from "@/lib/body-parts";
import { daysSince, isStale } from "@/lib/last-done";
import { todayInSeoul, todayLabel } from "@/lib/today";
import { signOut } from "./auth/actions";

type CardRow = { body_parts: string[]; workout_logs: { done_on: string }[] };

// 부위 버튼 아래 한 줄: "20장 · 17개 쉬는 중" (카드 수 · 오래 안 한 운동 수).
// 정보만 보여 줘요. 추천·자동 선택은 하지 않아요 (PRD "안 만들 것").
function partSummary(cards: CardRow[]): string {
  if (cards.length === 0) return "카드 없음";
  const resting = cards.filter((card) =>
    isStale(daysSince(card.workout_logs[0]?.done_on ?? null)),
  ).length;
  return `${cards.length}장 · ${resting > 0 ? `${resting}개 쉬는 중` : "다 했어요"}`;
}

// 화면 캡처에 주소가 그대로 남지 않게 가려요: "abcdef@naver.com" → "abc**@naver.com"
function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 3)}**@${domain}`;
}

// 홈의 부위 버튼. summary가 없으면(읽기 실패, 카드 0장) 이름만 보여요.
function PartLink({
  href,
  label,
  summary,
}: {
  href: string;
  label: string;
  summary?: string;
}) {
  return (
    <Link
      href={href}
      className="flex h-18 flex-col items-center justify-center rounded-lg bg-secondary text-secondary-foreground active:brightness-90"
    >
      <span className="text-item">{label}</span>
      {summary && (
        <span className="text-caption text-muted-foreground">{summary}</span>
      )}
    </Link>
  );
}

// 로그인한 사람과 내 카드 요약을 읽어요. 쿠키를 읽으므로 <Suspense> 안에서만 써요 (cacheComponents 규칙).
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

  // 카드마다 부위와 가장 늦은 체크 날짜 1개 (RLS 때문에 내 카드·내 기록만 와요)
  const { data, error } = await supabase
    .from("exercises")
    .select("body_parts, workout_logs(done_on)")
    .order("done_on", { referencedTable: "workout_logs", ascending: false })
    .limit(1, { referencedTable: "workout_logs" });
  if (error) console.error("[readHome]", error.code, error.message);

  // 이번 주에 체크한 날 (달력 줄)
  const today = todayInSeoul();
  const week = weekOf(today);
  const { data: logs, error: logsError } = await supabase
    .from("workout_logs")
    .select("done_on")
    .gte("done_on", week[0])
    .lte("done_on", week[6]);
  if (logsError) console.error("[readWeek]", logsError.code, logsError.message);

  const cards: CardRow[] = data ?? [];
  const summaryOf = (list: CardRow[]) =>
    cards.length > 0 ? partSummary(list) : undefined;

  return (
    <div className="flex w-full flex-col gap-6">
      {/* 읽지 못하면 "안 한 것"처럼 보이지 않게 줄을 숨겨요 */}
      {logs && (
        <WeekStrip
          today={today}
          done={new Set(logs.map((log) => log.done_on as string))}
        />
      )}

      {error && (
        <p className="text-body text-destructive">카드를 불러오지 못했어요</p>
      )}
      {!error && cards.length === 0 && (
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
          <PartLink
            key={part.value}
            href={`/parts/${part.value}`}
            label={part.label}
            summary={summaryOf(
              cards.filter((card) => card.body_parts.includes(part.value)),
            )}
          />
        ))}
        <PartLink
          href={`/parts/${ALL_PARTS}`}
          label="전체 보기"
          summary={summaryOf(cards)}
        />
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
        <p className="text-caption text-muted-foreground">
          {user.email && maskEmail(user.email)}
        </p>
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

// 오늘 날짜와 날씨 한 줄. 미리 만들어 두면 날짜가 멈추므로, 요청이 올 때마다 그려요.
async function TodayLine() {
  await connection();
  return (
    <p className="text-caption text-muted-foreground">
      {todayLabel()}
      <Weather />
    </p>
  );
}

// 홈: 부위를 골라 운동 목록으로 가요 (S3).
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-6 px-5 py-6">
      <header className="flex flex-col">
        {/* 읽는 동안에는 한 줄 높이(20px)만 비워 둬서 제목이 밀리지 않게 해요 */}
        <Suspense fallback={<div className="h-5" />}>
          <TodayLine />
        </Suspense>
        <h1 className="text-title">
          <AppTitle />
        </h1>
      </header>
      <Suspense fallback={<Loading label="확인 중" />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}
