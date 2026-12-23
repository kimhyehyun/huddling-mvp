import "server-only";
import { todayInSeoul } from "./today";

const DAY_MS = 24 * 60 * 60 * 1000;

// "YYYY-MM-DD" 두 날짜 사이가 며칠인지 (시간대 영향 없이 날짜만 비교)
function daysBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / DAY_MS);
}

// 마지막으로 한 날 → 며칠 전인지. 기록이 없으면 null. 오늘은 한국 날짜 기준 (decisions 10).
export function daysSince(lastDoneOn: string | null): number | null {
  if (!lastDoneOn) return null;
  return Math.max(0, daysBetween(lastDoneOn, todayInSeoul()));
}

// 화면에 보일 문구 (decisions 11)
export function lastDoneLabel(days: number | null): string {
  if (days === null) return "아직 안 함";
  if (days === 0) return "오늘";
  if (days === 1) return "어제";
  return `${days}일 전`;
}

// 오래 안 했다고 보는 기준 (가정: docs/design.md 3-3)
const STALE_DAYS = 14;

// 아직 안 했거나 14일 이상 안 한 운동인지. 목록의 노랑 배지와 홈의 "쉬는 중" 개수가 같이 써요.
export function isStale(days: number | null): boolean {
  return days === null || days >= STALE_DAYS;
}

// 순서: 아직 안 함 → 오래된 순 → 오늘. 같으면 이름 순 (decisions 14).
// 추천·자동 선택은 하지 않고 순서만 바꿔요.
export function byLongestAgo(
  a: { name: string; days: number | null },
  b: { name: string; days: number | null },
): number {
  const aDays = a.days ?? Infinity; // 기록 없음이 가장 위
  const bDays = b.days ?? Infinity;
  if (aDays !== bDays) return aDays > bDays ? -1 : 1; // 오래된 것이 위로
  return a.name.localeCompare(b.name, "ko");
}
