import Link from "next/link";
import { Button } from "@/components/ui/button";

// 없는 카드나 남의 카드 주소를 열었을 때 보여요.
export default function CardNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center justify-center gap-4 px-5 py-6 text-center">
      <p className="text-heading">카드를 찾을 수 없어요</p>
      <Button
        render={<Link href="/" />}
        nativeButton={false}
        variant="ghost"
        className="h-12 text-button text-muted-foreground"
      >
        ← 홈으로
      </Button>
    </main>
  );
}
