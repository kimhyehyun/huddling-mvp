import { Badge } from "@/components/ui/badge";

// 랜딩 목업 안에 넣는 화면들. 실제 앱 화면과 같은 토큰·클래스로 그려요 (가짜 데이터).
// 버튼이 아니라 그림이라 <div>로 그려요. 375px 폭 기준.

const PRESSED = "scale-95 brightness-90 ring-4 ring-foreground/25";
const BADGE = "h-7 px-3 text-caption";

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[812px] flex-col gap-5 bg-background px-5 pt-14 text-foreground">
      {children}
    </div>
  );
}

function Back({ label }: { label: string }) {
  return <p className="text-button text-muted-foreground">{label}</p>;
}

// ── 1. 카드 적기 ──────────────────────────────

const FORM_PARTS = ["하체", "엉덩이", "등", "가슴"];

export function FormScreen({
  selected,
  pressing,
}: {
  selected: boolean;
  pressing: "part" | "save" | null;
}) {
  return (
    <Screen>
      <h3 className="text-title">카드 적기</h3>
      <div className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">운동 이름 (필수)</span>
        <div className="flex h-12 items-center rounded-lg border border-input bg-input/30 px-3 text-body">
          스미스머신 스쿼트
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-caption text-muted-foreground">부위 (하나 이상)</span>
        <div className="grid grid-cols-2 gap-2">
          {FORM_PARTS.map((part) => {
            const on = part === "하체" && selected;
            return (
              <div
                key={part}
                className={`flex h-14 items-center justify-center rounded-lg text-item transition-all duration-300 ${
                  on ? "bg-primary text-primary-foreground" : "bg-secondary"
                } ${part === "하체" && pressing === "part" ? PRESSED : ""}`}
              >
                {part}
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">주의할 점</span>
        <div className="flex h-12 items-center rounded-lg border border-input bg-input/30 px-3 text-body">
          무릎이 안으로 모이지 않게
        </div>
      </div>
      <div
        className={`flex h-14 items-center justify-center rounded-lg bg-primary text-button text-primary-foreground transition-all duration-300 ${
          pressing === "save" ? PRESSED : ""
        }`}
      >
        저장
      </div>
    </Screen>
  );
}

// ── 운동 카드 (1번 결과, 3번 시작) ──────────────

export function CardScreen({
  done,
  pressing = false,
}: {
  done: boolean;
  pressing?: boolean;
}) {
  return (
    <Screen>
      <Back label="← 목록으로" />
      <div className="flex flex-col gap-2">
        <h3 className="text-title">스미스머신 스쿼트</h3>
        <div className="flex items-center gap-2">
          <span className="text-caption text-muted-foreground">하체 · 엉덩이</span>
          {done && (
            <Badge variant="done" className={BADGE}>
              ✓ 오늘
            </Badge>
          )}
        </div>
      </div>
      {/* 사진 자리 (4:3) */}
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-lg bg-secondary text-caption text-muted-foreground">
        동작 사진
      </div>
      <div className="flex flex-col gap-1 rounded-lg border-l-4 border-destructive bg-caution-bg p-4">
        <p className="text-heading text-destructive">주의할 점</p>
        <p className="text-body text-destructive">무릎이 안으로 모이지 않게</p>
      </div>
      {done ? (
        <div className="flex h-14 items-center justify-center rounded-lg bg-primary text-button text-primary-foreground">
          ✓ 오늘 했어요
        </div>
      ) : (
        <div
          className={`flex h-14 items-center justify-center rounded-lg bg-primary text-button text-primary-foreground transition-all duration-300 ${
            pressing ? PRESSED : ""
          }`}
        >
          오늘 했어요
        </div>
      )}
    </Screen>
  );
}

// ── 2. 부위 고르기 ─────────────────────────────

const HOME_PARTS = ["하체", "엉덩이", "등", "가슴", "어깨", "팔", "복부", "전체 보기"];

export function HomeScreen({ pressing }: { pressing: boolean }) {
  return (
    <Screen>
      <h3 className="text-title">운동복습핏</h3>
      <div className="grid grid-cols-2 gap-2">
        {HOME_PARTS.map((part) => (
          <div
            key={part}
            className={`flex h-16 items-center justify-center rounded-lg bg-secondary text-item transition-all duration-300 ${
              part === "등" && pressing ? PRESSED : ""
            }`}
          >
            {part}
          </div>
        ))}
      </div>
      <div className="flex h-14 items-center justify-center rounded-lg bg-primary text-button text-primary-foreground">
        카드 적기
      </div>
    </Screen>
  );
}

// ── 부위별 목록 (2번 결과, 3번 결과) ─────────────

type Row = { name: string; days: number | null };

function RowBadge({ days }: { days: number | null }) {
  if (days === 0) {
    return (
      <Badge variant="done" className={BADGE}>
        ✓ 오늘
      </Badge>
    );
  }
  if (days === null || days >= 14) {
    return (
      <Badge variant="stale" className={BADGE}>
        {days === null ? "아직 안 함" : `${days}일 전`}
      </Badge>
    );
  }
  return (
    <Badge variant="ghost" className={`${BADGE} text-muted-foreground`}>
      {days === 1 ? "어제" : `${days}일 전`}
    </Badge>
  );
}

export function ListScreen({
  title,
  rows,
  highlightFirst = false,
}: {
  title: string;
  rows: Row[];
  highlightFirst?: boolean;
}) {
  return (
    <Screen>
      <Back label="← 홈" />
      <h3 className="text-title">{title}</h3>
      <div className="flex flex-col divide-y divide-border border-y border-border">
        {rows.map((row, i) => (
          <div
            key={row.name}
            className={`flex min-h-14 items-center justify-between gap-3 px-2 py-3 transition-colors duration-300 ${
              highlightFirst && i === 0 ? "rounded-lg bg-secondary" : ""
            }`}
          >
            <span className="text-item">{row.name}</span>
            <RowBadge days={row.days} />
          </div>
        ))}
      </div>
    </Screen>
  );
}
