"use client";

import Link from "next/link";
import { useActionState } from "react";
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
      <label className="flex flex-col gap-1 text-lg">
        이메일
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state.email}
          key={state.email}
          className="rounded border border-gray-400 px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-lg">
        비밀번호
        <input
          name="password"
          type="password"
          required
          autoComplete={passwordAutoComplete}
          className="rounded border border-gray-400 px-3 py-2"
        />
      </label>

      {state.message && (
        <p aria-live="polite" className="text-red-600">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-4 py-3 text-lg text-white disabled:opacity-50"
      >
        {pending ? pendingLabel : submitLabel}
      </button>

      <p className="text-center">
        {switchText}{" "}
        <Link href={switchHref} className="underline">
          {switchLabel}
        </Link>
      </p>
    </form>
  );
}
