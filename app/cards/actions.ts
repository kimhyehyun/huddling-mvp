"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isBodyPart } from "@/lib/body-parts";
import { PHOTO_BUCKET, PHOTO_TYPES, photoProblem } from "@/lib/photos";

// 화면에 돌려줄 값: 오류 문구 + 적은 내용(오류가 나도 다시 채우려고)
export type CardFormState = {
  message: string;
  values: {
    name: string;
    bodyParts: string[];
    description: string;
    caution: string;
  };
};

// 카드 저장. 성공하면 홈(/)으로 가요.
export async function createExercise(
  _prev: CardFormState,
  formData: FormData,
): Promise<CardFormState> {
  const values = {
    name: String(formData.get("name") ?? "").trim(),
    bodyParts: formData.getAll("body_parts").map(String),
    description: String(formData.get("description") ?? "").trim(),
    caution: String(formData.get("caution") ?? "").trim(),
  };

  // 1) 로그인 확인 (화면을 거치지 않고 요청이 올 수도 있어서 여기서도 확인)
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // 2) 입력 검사
  if (!values.name) {
    return { message: "운동 이름을 적어 주세요.", values };
  }
  const bodyParts = [...new Set(values.bodyParts)].filter(isBodyPart);
  if (bodyParts.length === 0 || bodyParts.length !== values.bodyParts.length) {
    return { message: "부위를 하나 이상 골라 주세요.", values };
  }

  // 3) 사진 (비워도 됨). 크기·종류 확인 (S7, decisions 9)
  const photoEntry = formData.get("photo");
  const photo =
    photoEntry instanceof File && photoEntry.size > 0 ? photoEntry : null;
  if (photo) {
    const problem = photoProblem(photo);
    if (problem) return { message: problem, values };
  }

  // 카드 번호를 서버에서 먼저 정해요. 사진 파일 이름에 써야 해서요.
  const exerciseId = crypto.randomUUID();

  // 4) 사진을 비공개 칸에 "내 user_id/카드 id.확장자"로 올리기
  let photoPath: string | null = null;
  if (photo) {
    photoPath = `${user.id}/${exerciseId}.${PHOTO_TYPES[photo.type]}`;
    const { error: uploadError } = await supabase.storage
      .from(PHOTO_BUCKET)
      .upload(photoPath, photo, { contentType: photo.type, upsert: false });
    if (uploadError) {
      console.error("[createExercise:photo]", uploadError.message);
      return {
        message: "사진을 올리지 못했어요. 잠시 뒤 다시 해 주세요.",
        values,
      };
    }
  }

  // 5) 저장. 주인(user_id)은 화면에서 받지 않고 로그인한 사람으로 넣어요.
  const { error } = await supabase.from("exercises").insert({
    id: exerciseId,
    user_id: user.id,
    name: values.name,
    body_parts: bodyParts,
    description: values.description || null,
    caution: values.caution || null,
    photo_path: photoPath,
  });

  if (error) {
    // 원인을 찾으려고 오류 번호·문구만 서버 기록에 남겨요 (입력 내용·키는 남기지 않음)
    console.error("[createExercise]", error.code, error.message);
    return { message: "저장하지 못했어요. 잠시 뒤 다시 해 주세요.", values };
  }

  revalidatePath("/");
  redirect("/");
}
