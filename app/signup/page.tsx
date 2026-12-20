import { AuthForm } from "../auth/auth-form";
import { signUp } from "../auth/actions";

export default function SignupPage() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center justify-center gap-6 px-5 py-6">
      <h1 className="text-title">운동복습핏</h1>
      <h2 className="text-heading text-muted-foreground">가입하기</h2>
      <AuthForm
        action={signUp}
        submitLabel="가입하기"
        pendingLabel="가입 중…"
        switchText="이미 가입했나요?"
        switchHref="/login"
        passwordAutoComplete="new-password"
        switchLabel="로그인"
      />
    </main>
  );
}
