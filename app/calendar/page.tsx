import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { DayMark } from "@/components/day-mark";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { isMonth, monthOf, shiftMonth, WEEKDAYS } from "@/lib/calendar";
import { createClient } from "@/lib/supabase/server";
import { todayInSeoul } from "@/lib/today";

// 월 달력 (/calendar, /calendar?month=2026-11). 카드를 하나라도 체크한 날을 표시해요.
export default function CalendarPage({ searchParams }: PageProps<"/calendar">) {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-5 py-6">
      <Button
        render={<Link href="/" />}
        nativeButton={false}
        variant="ghost"
        className="h-12 self-start px-2 text-button text-muted-foreground"
      >
        ← 홈
      </Button>
      <Suspense fallback={<Loading label="불러오는 중…" />}>
        {searchParams.then(({ month }) => (
          <Month requested={month} />
        ))}
      </Suspense>
    </main>
  );
}

async function Month({ requested }: { requested: unknown }) {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const today = todayInSeoul();
  // 주소 값이 없거나 이상하면 이번 달을 보여 줘요. 앞으로 올 달도 볼 수 있어요.
  const month = isMonth(requested) ? requested : today.slice(0, 7);
  const { blanks, days } = monthOf(month);

  // 이 달의 체크 날짜만 읽어요 (RLS 때문에 내 기록만 와요)
  const { data, error } = await supabase
    .from("workout_logs")
    .select("done_on")
    .gte("done_on", days[0])
    .lte("done_on", days[days.length - 1]);
  if (error) console.error("[readMonth]", error.code, error.message);
  const done = new Set((data ?? []).map((row) => row.done_on as string));

  const [year, number] = month.split("-").map(Number);
  const arrow = "h-12 w-12 text-title text-muted-foreground";

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Button
          render={<Link href={`/calendar?month=${shiftMonth(month, -1)}`} />}
          nativeButton={false}
          variant="ghost"
          aria-label="이전 달"
          className={arrow}
        >
          ‹
        </Button>
        <h1 className="text-heading">
          {year}년 {number}월
        </h1>
        <Button
          render={<Link href={`/calendar?month=${shiftMonth(month, 1)}`} />}
          nativeButton={false}
          variant="ghost"
          aria-label="다음 달"
          className={arrow}
        >
          ›
        </Button>
      </div>

      {error && (
        <p className="text-body text-destructive">기록을 불러오지 못했어요</p>
      )}

      <div className="grid grid-cols-7 justify-items-center gap-y-2">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday} className="text-caption text-muted-foreground">
            {weekday}
          </span>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {days.map((day) => (
          <DayMark key={day} day={day} done={done.has(day)} today={today} />
        ))}
      </div>

      <div className="flex justify-center gap-4 text-caption text-muted-foreground">
        <span className="flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-full bg-primary" />
          운동한 날
        </span>
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className="size-3 rounded-full bg-today"
          />
          오늘
        </span>
      </div>
    </section>
  );
}
