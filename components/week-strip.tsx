import Link from "next/link";
import { DayMark } from "@/components/day-mark";
import { WEEKDAYS, weekOf } from "@/lib/calendar";

// 홈의 이번 주 7일 줄 (달력의 닫힌 상태). 누르면 월 달력으로 가요.
export function WeekStrip({
  today,
  done,
}: {
  today: string;
  done: Set<string>;
}) {
  return (
    <Link
      href="/calendar"
      aria-label="달력 보기"
      className="grid grid-cols-7 rounded-lg bg-card py-3 active:brightness-90"
    >
      {weekOf(today).map((day, i) => (
        <span key={day} className="flex flex-col items-center gap-1">
          <span className="text-caption text-muted-foreground">
            {WEEKDAYS[i]}
          </span>
          <DayMark day={day} done={done.has(day)} today={today} />
        </span>
      ))}
    </Link>
  );
}
