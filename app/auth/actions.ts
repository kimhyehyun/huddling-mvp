"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { message: string; email: string };

const MIN_PASSWORD = 6; // Supabase 기본값 (가정)

function readForm(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  };
}

// 가입: 성공하면 바로 로그인된 채로 홈(/)으로 가요.
export async function signUp(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { email, password } = readForm(formData);

  if (!email) return { message: "이메일을 적어 주세요.", email };
  if (password.length < MIN_PASSWORD) {
    return { message: `비밀번호는 ${MIN_PASSWORD}자 이상이어야 해요.`, email };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    if (error.code === "user_already_exists") {
      return { message: "이미 가입한 이메일이에요. 로그인해 주세요.", email };
    }
    if (error.code === "weak_password") {
      return { message: `비밀번호는 ${MIN_PASSWORD}자 이상이어야 해요.`, email };
    }
    if (error.code === "email_address_invalid") {
      return { message: "이메일 주소를 다시 확인해 주세요.", email };
    }
    return { message: "가입하지 못했어요. 잠시 뒤 다시 해 주세요.", email };
  }

  // 이메일 확인이 켜져 있으면 로그인 정보(session)가 오지 않아요.
  if (!data.session) {
    return {
      message:
        "가입은 됐지만 바로 로그인되지 않았어요. Supabase의 이메일 확인 설정을 꺼 주세요.",
      email,
    };
  }

  redirect("/");
}

// 로그인
export async function signIn(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { email, password } = readForm(formData);

  if (!email || !password) {
    return { message: "이메일과 비밀번호를 모두 적어 주세요.", email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { message: "이메일 또는 비밀번호가 맞지 않아요.", email };
  }

  redirect("/");
}

// 로그아웃
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
