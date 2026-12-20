"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

// 한 장면: 보여 줄 화면 + 머무는 시간(ms)
export type Frame = { screen: ReactNode; ms: number };

// 실제 화면 폭(375px)을 0.64배로 줄여 240px 안에 넣어요.
const SCREEN_WIDTH = 375;
const SCALE = 0.64;
// 아이폰 화면 높이(812px) 중 위 2/3만 보여요.
const VISIBLE_HEIGHT = Math.round(812 * SCALE * (2 / 3));

// 움직임 줄이기 설정(운영체제 설정)을 읽어요
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReduce(onChange: () => void) {
  const media = window.matchMedia(REDUCE_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

// 아이폰 목업. 장면을 차례로 바꿔 기능을 보여 줘요 (누르기 → 화면 바뀜 → 결과).
// - 화면에 보일 때만 움직여요
// - 움직임 줄이기 설정이면 stillFrame 한 장만 보여요
// - 그림이라 화면 읽기 프로그램은 읽지 않아요 (aria-hidden, inert)
export function PhoneMockup({
  frames,
  stillFrame,
}: {
  frames: Frame[];
  stillFrame: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const reduce = useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => false,
  );

  // 화면에 30% 이상 보이는지 지켜봐요
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 보일 때만 다음 장면으로 넘겨요
  useEffect(() => {
    if (!visible || reduce) return;
    const timer = setTimeout(
      () => setStep((s) => (s + 1) % frames.length),
      frames[step].ms,
    );
    return () => clearTimeout(timer);
  }, [visible, reduce, step, frames]);

  const current = reduce ? stillFrame : step;

  return (
    <div ref={ref} aria-hidden="true" inert className="mx-auto w-[260px] select-none">
      {/* 아이폰 테두리. 아래 1/3은 잘라서 위 2/3만 보여요 */}
      <div
        className="relative overflow-hidden rounded-t-[44px] border-[10px] border-b-0 border-secondary bg-background"
        style={{ height: VISIBLE_HEIGHT + 10 }}
      >
        {/* 카메라 자리 */}
        <div className="absolute top-2 left-1/2 z-20 h-5 w-20 -translate-x-1/2 rounded-full bg-secondary" />

        {frames.map((frame, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-opacity duration-300 ease-out"
            style={{ opacity: i === current ? 1 : 0 }}
          >
            <div
              style={{
                width: SCREEN_WIDTH,
                transform: `scale(${SCALE})`,
                transformOrigin: "top left",
              }}
            >
              {frame.screen}
            </div>
          </div>
        ))}

        {/* 잘린 아래쪽을 배경색으로 부드럽게 */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-6 bg-gradient-to-t from-background to-transparent" />
      </div>
    </div>
  );
}
