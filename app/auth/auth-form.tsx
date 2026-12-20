"use client";

import Link from "next/link";
import { useActionState } from "react";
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
}: Props) {
  const [state, formAction, pending] = useActionState(action, {
    message: "",
    email: "",
  });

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
        <Input
          name="password"
          type="password"
          required
          autoComplete={passwordAutoComplete}
          aria-invalid={Boolean(state.message) || undefined}
          className="h-12 text-body"
        />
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
