import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToastButton } from "./toast-button";

// 디자인 견본 페이지예요. 실제 데이터가 아니라 보여 주기용 값이에요.
// 화면 순서: 뒤로 가기 → 제목 → 고르기 → 요약 → 표 (docs/design.md 4번)

const PARTS = ["하체", "엉덩이", "등", "가슴", "어깨", "팔", "복부", "전체"];
const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
const LOG = [
  { name: "스미스머신 스쿼트", done: [true, false, true, false, false, true, false] },
];

export default function LabPage() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-8 px-5 py-6">
      {/* 1. 뒤로 가기 — 보조 버튼(글자만) */}
      <Button
        variant="ghost"
        className="h-12 self-start px-2 text-button text-muted-foreground"
        render={<Link href="/" />}
        nativeButton={false}
      >
        ← 홈
      </Button>

      {/* 2. 제목 */}
      <h1 className="text-title">디자인 견본</h1>

      {/* 3. 고르기 — 선택된 것만 주색 */}
      <section className="grid grid-cols-2 gap-2">
        {PARTS.map((part) => {
          const selected = part === "하체";
          return (
            <button
              key={part}
              aria-pressed={selected}
              className={
                selected
                  ? "h-16 rounded-lg bg-primary text-item text-primary-foreground"
                  : "h-16 rounded-lg bg-secondary text-item text-secondary-foreground"
              }
            >
              {part}
            </button>
          );
        })}
      </section>

      {/* 4. 숫자 요약 — 작은 이름 위, 큰 숫자 아래, 숫자에 주색 안 씀 */}
      <section className="grid grid-cols-2 gap-2">
        <Card>
          <CardContent className="flex flex-col gap-1">
            <span className="text-caption text-muted-foreground">카드</span>
            <span className="text-title">4장</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col gap-1">
            <span className="text-caption text-muted-foreground">오래 안 한 운동</span>
            <span className="text-title">2개</span>
          </CardContent>
        </Card>
      </section>

      {/* 5. 기록 표 — 있음 ○, 없음 빈칸 */}
      <section className="flex flex-col gap-2">
        <h2 className="text-heading">이번 주 기록</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-caption">운동</TableHead>
              {DAYS.map((d) => (
                <TableHead key={d} className="text-center text-caption">
                  {d}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {LOG.map((row) => (
              <TableRow key={row.name}>
                <TableCell className="text-body">{row.name}</TableCell>
                {row.done.map((did, i) => (
                  <TableCell key={i} className="text-center text-body">
                    {did ? "○" : ""}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      {/* 컴포넌트 모음 */}
      <section className="flex flex-col gap-4">
        <h2 className="text-heading">컴포넌트</h2>

        {/* 배지 */}
        <div className="flex flex-wrap gap-2">
          <Badge variant="done" className="h-7 px-3 text-caption">✓ 오늘</Badge>
          <Badge variant="stale" className="h-7 px-3 text-caption">23일 전</Badge>
          <Badge variant="stale" className="h-7 px-3 text-caption">아직 안 함</Badge>
          <Badge variant="ghost" className="h-7 px-3 text-caption text-muted-foreground">
            5일 전
          </Badge>
        </div>

        {/* 입력칸 */}
        <label className="flex flex-col gap-1">
          <span className="text-caption text-muted-foreground">운동 이름 (필수)</span>
          <Input className="h-12 text-body" placeholder="스미스머신 스쿼트" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-caption text-muted-foreground">운동 이름 (오류 예시)</span>
          <Input className="h-12 text-body" aria-invalid defaultValue="" />
          <span className="text-caption text-destructive">이름을 적어 주세요</span>
        </label>

        {/* 카드 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-heading">스미스머신 스쿼트</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="rounded-lg border-l-4 border-destructive bg-caution-bg p-3">
              <p className="text-heading text-destructive">주의할 점</p>
              <p className="text-body text-destructive">무릎이 안으로 모이지 않게</p>
            </div>
            <p className="text-body">발을 어깨너비로 벌리고 엉덩이를 뒤로 빼며 앉아요.</p>
          </CardContent>
        </Card>

        {/* 버튼: 핵심(주색 바탕) + 보조(글자만) */}
        <ToastButton />
        <Button variant="ghost" className="h-12 w-full text-button text-muted-foreground">
          목록으로
        </Button>
        <Button disabled className="h-14 w-full text-button">
          저장 중…
        </Button>
      </section>
    </main>
  );
}
