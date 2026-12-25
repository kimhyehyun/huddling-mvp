// 달력 계산. 날짜는 모두 "YYYY-MM-DD" 글자로 다루고, UTC로만 계산해서 시간대에 흔들리지 않게 해요.
// "오늘"이 며칠인지는 lib/today.ts(한국 시간)가 정해요.

export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
const toDay = (date: Date) => date.toISOString().slice(0, 10);

function addDays(day: string, amount: number): string {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return toDay(date);
}

// 그 날이 들어 있는 주의 7일 (일요일부터)
export function weekOf(day: string): string[] {
  const sunday = addDays(day, -toDate(day).getUTCDay());
  return WEEKDAYS.map((_, i) => addDays(sunday, i));
}

// "YYYY-MM" 달의 날짜들과, 1일 앞에 비워 둘 칸 수
export function monthOf(month: string): { blanks: number; days: string[] } {
  const first = toDate(`${month}-01`);
  const last = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return {
    blanks: first.getUTCDay(),
    days: Array.from({ length: last }, (_, i) => addDays(`${month}-01`, i)),
  };
}

// 앞 달(-1) / 뒷 달(+1)
export function shiftMonth(month: string, amount: number): string {
  const date = toDate(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + amount);
  return toDay(date).slice(0, 7);
}

export function isMonth(value: unknown): value is string {
  return typeof value === "string" && /^20\d{2}-(0[1-9]|1[0-2])$/.test(value);
}
