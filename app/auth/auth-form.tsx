"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AuthState } from "./actions";

type Props = {
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  submitLabel: string;
  pendingLabel: string;
  switchText: string;
  switchHref: string;
  switchLabel: string;
  // 가입 화면은 "new-password", 로그인 화면은 "current-password"
  passwordAutoComplete: "new-password" | "current-password";
  // 비밀번호 칸 아래 조건 안내 (가입 화면만)
  passwordHint?: string;
};

// 가입·로그인 화면이 함께 쓰는 폼.
// 오류가 나면 문구를 보여 주고, 처리 중에는 버튼을 막아요.
export function AuthForm({
  action,
  submitLabel,
  pendingLabel,
  switchText,
  switchHref,
  switchLabel,
  passwordAutoComplete,
  passwordHint,
}: Props) {
  const [state, formAction, pending] = useActionState(action, {
    message: "",
    email: "",
  });
  // 비밀번호를 글자로 보여 줄지 (눈 버튼으로 껐다 켰다)
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="flex w-full flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">이메일</span>
        <Input
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state.email}
          key={state.email}
          aria-invalid={Boolean(state.message) || undefined}
          className="h-12 text-body"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">비밀번호</span>
        <div className="relative">
          <Input
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete={passwordAutoComplete}
            aria-invalid={Boolean(state.message) || undefined}
            className="h-12 pr-12 text-body"
          />
          {/* 누를 곳은 48px로 넉넉하게 (design.md 1번: 넉넉한 누르는 영역) */}
          <button
            type="button"
            onClick={() => setShowPassword((shown) => !shown)}
            aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" className="size-5" />
            ) : (
              <Eye aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
        {passwordHint && (
          <span className="text-caption text-muted-foreground">
            {passwordHint}
          </span>
        )}
      </label>

      {state.message && (
        <p aria-live="polite" className="text-caption text-destructive">
          {state.message}
        </p>
      )}

      <Button type="submit" disabled={pending} className="mt-2 h-14 w-full text-button">
        {pending ? pendingLabel : submitLabel}
      </Button>

      <p className="text-center text-body text-muted-foreground">
        {switchText}{" "}
        <Link
          href={switchHref}
          className="font-semibold text-foreground underline underline-offset-4"
        >
          {switchLabel}
        </Link>
      </p>
    </form>
  );
}
