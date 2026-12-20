import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// 링크를 공유할 때 보이는 미리보기 이미지 (1200×630).
// 빌드할 때 한 번 만들어 두고 계속 써요. 색은 docs/design.md 토큰 값이에요.

export const alt = "운동복습핏 — PT에서 배운 운동, 헬스장에서 다시 꺼내 쓰기";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// 한글을 그리려면 글꼴 파일이 필요해요. 프로젝트 안 assets/fonts의 SUIT(OFL 무료 글꼴)를 읽어요.
// (인터넷에서 받으면 빌드할 때 미리 만들기가 멈춰서, 파일로 넣어 두었어요)
const [extraBold, medium] = await Promise.all(
  ["SUIT-ExtraBold.otf", "SUIT-Medium.otf"].map((file) =>
    readFile(join(process.cwd(), "assets/fonts", file)),
  ),
);

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background: "#0e0f11",
          color: "#f2f4f6",
          fontFamily: "SUIT",
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 500, color: "#9ba1a9" }}>
          PT 받고 혼자 헬스장 가서 무슨 운동을 할지 모르는 사람을 위한
        </div>
        <div style={{ fontSize: 104, fontWeight: 800, marginTop: 16 }}>운동복습핏</div>
        <div style={{ fontSize: 40, fontWeight: 500, marginTop: 24, lineHeight: 1.4 }}>
          PT에서 배운 운동을 카드로 적어 두고,
        </div>
        <div style={{ fontSize: 40, fontWeight: 500, lineHeight: 1.4 }}>
          헬스장에서 오래 안 한 운동부터 꺼내 써요.
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 48 }}>
          <div
            style={{
              display: "flex",
              padding: "14px 28px",
              borderRadius: 999,
              background: "#ffc940",
              color: "#1a1400",
              fontSize: 30,
              fontWeight: 800,
            }}
          >
            23일 전
          </div>
          <div
            style={{
              display: "flex",
              padding: "14px 28px",
              borderRadius: 999,
              background: "#06cbbb",
              color: "#001114",
              fontSize: 30,
              fontWeight: 800,
            }}
          >
            ✓ 오늘 했어요
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "SUIT", data: extraBold, weight: 800, style: "normal" },
        { name: "SUIT", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
