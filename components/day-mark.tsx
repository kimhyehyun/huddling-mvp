import { cn } from "@/lib/utils";

// 달력의 날짜 한 칸. 홈의 이번 주 줄과 월 달력이 같이 써요.
// 운동한 날 = 주색 바탕(완료 표시, design.md 3-1), 오늘 = 보라 (안 했으면 테두리만, 했으면 안까지 채움)
export function DayMark({
  day,
  done,
  today,
}: {
  day: string; // "YYYY-MM-DD"
  done: boolean;
  today: string;
}) {
  const [, month, date] = day.split("-").map(Number);
  return (
    <span
      className={cn(
        "flex size-9 items-center justify-center rounded-full border-2 border-transparent text-caption",
        done && "bg-primary text-primary-foreground",
        !done && day > today && "text-muted-foreground",
        day === today && "border-today font-bold",
        day === today && done && "bg-today text-foreground",
      )}
    >
      <span aria-hidden>{date}</span>
      <span className="sr-only">
        {month}월 {date}일{day === today ? " 오늘" : ""}
        {done ? " 운동한 날" : ""}
      </span>
    </span>
  );
}
