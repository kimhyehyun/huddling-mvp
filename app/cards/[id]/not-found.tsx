import Link from "next/link";

// 없는 카드나 남의 카드 주소를 열었을 때 보여요.
export default function CardNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-4 p-6">
      <p className="text-xl">카드를 찾을 수 없어요</p>
      <Link href="/" className="underline">
        ← 홈으로
      </Link>
    </main>
  );
}
