import Link from "next/link";

// /parts/foo 처럼 없는 부위 주소를 열었을 때 보여요.
export default function PartNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-4 p-6">
      <p className="text-xl">찾을 수 없어요</p>
      <Link href="/" className="underline">
        ← 홈으로
      </Link>
    </main>
  );
}
