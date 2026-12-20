import { CardForm } from "./card-form";

// 카드 적기 화면 (/cards/new). 로그인 확인은 proxy.ts와 서버 액션이 해요.
export default function NewCardPage() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-6 px-5 py-6">
      <h1 className="text-title">카드 적기</h1>
      <CardForm />
    </main>
  );
}
