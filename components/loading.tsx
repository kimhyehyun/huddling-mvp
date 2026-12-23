import Image from "next/image";

// 불러오는 동안 보이는 화면: 덤벨 컬 캐릭터 + 문구.
// 움직임은 SVG 파일 안에 들어 있어요. 뜻은 문구가 전하므로 그림의 alt는 비워 둬요.
export function Loading({ label }: { label: string }) {
  return (
    // 카드 상자: 내용이 나올 자리를 화면 아래까지 채워요. 어두운 배경에서 그림이 묻히지 않게 한 단계 밝은 바탕 + 테두리
    <div
      role="status"
      className="flex w-full flex-1 flex-col items-center justify-center rounded-lg border border-border bg-card px-4 py-8"
    >
      <Image
        src="/loading-dumbbell.svg"
        alt=""
        width={160}
        height={160}
        loading="eager"
        unoptimized
      />
      {/* 그림 파일 아래쪽 빈 여백(약 16px)만큼 문구를 위로 당겨요 */}
      <p className="-mt-3 text-body text-muted-foreground">{label}</p>
    </div>
  );
}
