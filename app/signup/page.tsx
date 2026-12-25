import { AppTitle } from "@/components/app-title";
import { AuthForm } from "../auth/auth-form";
import { signUp } from "../auth/actions";

export default function SignupPage() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center justify-center gap-6 px-5 py-6">
      <h1 className="text-title">
        <AppTitle />
      </h1>
      {/* 로그인 화면과 헷갈리지 않게 제목과 안내를 다르게 */}
      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-heading">처음 오셨네요</h2>
        <p className="text-body text-muted-foreground">
          이메일과 비밀번호만 있으면 돼요
        </p>
      </div>
      <AuthForm
        action={signUp}
        submitLabel="가입하기"
        pendingLabel="가입 중…"
        switchText="이미 가입했나요?"
        switchHref="/login"
        passwordAutoComplete="new-password"
        passwordHint="6자 이상" // actions.ts의 MIN_PASSWORD와 같은 값
        switchLabel="로그인"
      />
    </main>
  );
}
