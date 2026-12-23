import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CardForm } from "./card-form";

// 카드 적기 화면 (/cards/new). 로그인 확인은 proxy.ts와 서버 액션이 해요.
export default function NewCardPage() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-5 py-6">
      {/* 뒤로 가기 → 제목 순서 (docs/design.md 4-1) */}
      <Button
        render={<Link href="/" />}
        nativeButton={false}
        variant="ghost"
        className="h-12 self-start px-2 text-button text-muted-foreground"
      >
        ← 홈
      </Button>
      <h1 className="text-title">카드 적기</h1>
      <CardForm />
    </main>
  );
}
