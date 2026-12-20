import { Badge } from "@/components/ui/badge";
import { lastDoneLabel } from "@/lib/last-done";

// 오래 안 했다고 노랑으로 보이는 기준 (가정: docs/design.md 3-3)
const STALE_DAYS = 14;

// 마지막으로 한 날 배지 — 오래될수록 눈에 띄게 (지킬 것 1)
// 아직 안 함·14일 이상: 노랑 / 오늘: 주색(완료 표시) / 나머지: 흐린 글자
export function DaysBadge({ days }: { days: number | null }) {
  const size = "h-7 px-3 text-caption";

  if (days === 0) {
    return (
      <Badge variant="done" className={size}>
        ✓ 오늘
      </Badge>
    );
  }
  if (days === null || days >= STALE_DAYS) {
    return (
      <Badge variant="stale" className={size}>
        {lastDoneLabel(days)}
      </Badge>
    );
  }
  return (
    <Badge variant="ghost" className={`${size} text-muted-foreground`}>
      {lastDoneLabel(days)}
    </Badge>
  );
}
