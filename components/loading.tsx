import Image from "next/image";

// 불러오는 동안 보이는 화면: 덤벨 컬 캐릭터 + 문구.
// 움직임은 SVG 파일 안에 들어 있어요. 뜻은 문구가 전하므로 그림의 alt는 비워 둬요.
export function Loading({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="flex flex-1 flex-col items-center justify-center py-8"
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
