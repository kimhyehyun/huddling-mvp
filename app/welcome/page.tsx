import { AppTitle } from "@/components/app-title";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardScreen, FormScreen, HomeScreen, ListScreen } from "./mock-screens";
import { PhoneMockup, type Frame } from "./phone-mockup";

// 랜딩: 로그인 안 한 사람이 / 에 오면 proxy.ts가 이 화면을 보여 줘요 (주소는 / 그대로).
// 로그인·개인정보 없이 보이고, 미리 만들어 둔 화면이라 바로 떠요.

const TITLE = "운동복습핏";
const DESCRIPTION =
  "PT에서 배운 운동을 카드로 적어 두고, 헬스장에서 오래 안 한 운동부터 꺼내 써요.";

export const metadata: Metadata = {
  title: `${TITLE} — PT에서 배운 운동, 헬스장에서 다시 꺼내 쓰기`,
  description: DESCRIPTION,
  openGraph: {
    title: `${TITLE} — PT에서 배운 운동, 헬스장에서 다시 꺼내 쓰기`,
    description: DESCRIPTION,
    url: "/",
    siteName: TITLE,
    locale: "ko_KR",
    type: "website",
    // 여기서 openGraph를 새로 적으면 공통 미리보기 이미지가 덮여서 빠져요. 그래서 직접 적어요.
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/opengraph-image"] },
};

// 기능 목업: 누르기 → 화면 바뀜 → 결과. 한 바퀴 5초, 누르는 동작은 0.3초.
const BACK_ROWS = [
  { name: "시티드 로우", days: 23 },
  { name: "랫풀다운", days: 5 },
  { name: "케이블 로우", days: 1 },
];
const LEGS_ROWS = [
  { name: "레그 프레스", days: null },
  { name: "루마니안 데드리프트", days: 1 },
];

const WRITE_FRAMES: Frame[] = [
  { screen: <FormScreen selected={false} pressing={null} />, ms: 1200 },
  { screen: <FormScreen selected={false} pressing="part" />, ms: 300 },
  { screen: <FormScreen selected pressing={null} />, ms: 900 },
  { screen: <FormScreen selected pressing="save" />, ms: 300 },
  { screen: <CardScreen done={false} />, ms: 2300 },
];

const PICK_FRAMES: Frame[] = [
  { screen: <HomeScreen pressing={false} />, ms: 1200 },
  { screen: <HomeScreen pressing />, ms: 300 },
  { screen: <ListScreen title="등" rows={BACK_ROWS} />, ms: 1400 },
  { screen: <ListScreen title="등" rows={BACK_ROWS} highlightFirst />, ms: 2100 },
];

const CHECK_FRAMES: Frame[] = [
  { screen: <CardScreen done={false} />, ms: 1200 },
  { screen: <CardScreen done={false} pressing />, ms: 300 },
  { screen: <CardScreen done />, ms: 1500 },
  {
    screen: (
      <ListScreen
        title="하체"
        rows={[...LEGS_ROWS, { name: "스미스머신 스쿼트", days: 0 }]}
      />
    ),
    ms: 2000,
  },
];

// 핵심 흐름 순서 (docs/slices.md): 카드 적기 → 부위 골라 오래 안 한 운동 보기 → 체크
const FEATURES = [
  {
    label: "PT 회원 · 수업 끝나고",
    title: "배운 운동을 카드 한 장에",
    lines: [
      "이름, 부위, 주의할 점, 사진을 카드 한 장에 적어요.",
      "다음 회차에 다시 배우면 같은 카드에 덧붙여요.",
    ],
    frames: WRITE_FRAMES,
    still: 4,
  },
  {
    label: "PT 회원 · 헬스장에서",
    title: "오래 안 한 운동이 맨 위에",
    lines: [
      "부위를 누르면 운동마다 마지막으로 한 날이 보여요.",
      "오래 안 한 운동은 노란색으로 먼저 눈에 띄어요.",
    ],
    frames: PICK_FRAMES,
    still: 3,
  },
  {
    label: "PT 회원 · 운동 끝나고",
    title: "버튼 한 번으로 오늘 체크",
    lines: [
      "운동을 마치고 [오늘 했어요]만 누르면 끝이에요.",
      "목록에 '오늘'로 바뀌어서 다음 운동을 고르기 쉬워요.",
    ],
    frames: CHECK_FRAMES,
    still: 2,
  },
];

function StartButtons() {
  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
      <Button
        render={<Link href="/signup" />}
        nativeButton={false}
        className="h-14 w-full text-button sm:w-auto sm:px-10"
      >
        시작하기
      </Button>
      <Button
        render={<Link href="/login" />}
        nativeButton={false}
        variant="ghost"
        className="h-12 text-button text-muted-foreground"
      >
        이미 계정이 있어요 · 로그인
      </Button>
    </div>
  );
}

export default function WelcomePage() {
  return (
    // break-keep: 한글이 낱말 중간("꺼 / 내")에서 줄바뀌지 않게
    <main className="flex flex-col break-keep">
      {/* 첫 화면 */}
      <section className="mx-auto grid w-full max-w-5xl items-center gap-10 px-5 pt-20 pb-16 md:grid-cols-2 md:pt-24 md:pb-20">
        <div className="flex flex-col items-start gap-6">
          <p className="text-item text-muted-foreground">
            PT 받고 혼자 헬스장 가서 무슨 운동을 할지 모르는 사람을 위한
          </p>
          <h1 className="text-display">
            <AppTitle />
          </h1>
          <p className="max-w-xl text-heading font-normal">{DESCRIPTION}</p>
          <StartButtons />
        </div>
        {/* PC 첫 화면에서 바로 앱 모습이 보이게. 휴대폰은 바로 아래 기능 2에 같은 목업이 있어서 숨겨요 */}
        <div className="hidden md:block">
          <PhoneMockup frames={PICK_FRAMES} stillFrame={3} />
        </div>
      </section>

      {/* 핵심 기능 3개 */}
      {FEATURES.map((feature, i) => (
        <section
          key={feature.title}
          className="border-t border-border"
          aria-labelledby={`feature-${i}`}
        >
          <div className="mx-auto grid w-full max-w-5xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
            <div className="flex flex-col items-start gap-3">
              <Badge variant="secondary" className="h-7 px-3 text-caption">
                {feature.label}
              </Badge>
              <h2 id={`feature-${i}`} className="text-title">
                {feature.title}
              </h2>
              <div className="text-body text-muted-foreground">
                {feature.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
            <PhoneMockup frames={feature.frames} stillFrame={feature.still} />
          </div>
        </section>
      ))}

      {/* 맨 아래: 시작하기 한 번 더 */}
      <section className="border-t border-border">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-6 px-5 py-20">
          <h2 className="text-title">오늘 배운 운동, 카드로 남겨 두세요</h2>
          <StartButtons />
          <p className="text-caption text-muted-foreground">
            무료 웹 서비스예요. 앱을 설치하지 않아도 돼요.
          </p>
        </div>
      </section>
    </main>
  );
}
