import { AuthForm } from "../auth/auth-form";
import { signUp } from "../auth/actions";

export default function SignupPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-3xl font-semibold">운동복습핏</h1>
      <h2 className="text-xl">가입하기</h2>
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
