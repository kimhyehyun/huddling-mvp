import { AppTitle } from "@/components/app-title";
import { AuthForm } from "../auth/auth-form";
import { signIn } from "../auth/actions";

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center justify-center gap-6 px-5 py-6">
      <h1 className="text-title">
        <AppTitle />
      </h1>
      <h2 className="text-heading text-muted-foreground">로그인</h2>
      <AuthForm
        action={signIn}
        submitLabel="로그인"
        pendingLabel="로그인 중…"
        switchText="처음이신가요?"
        switchHref="/signup"
        passwordAutoComplete="current-password"
        switchLabel="가입하기"
      />
    </main>
  );
}
