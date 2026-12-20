"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isBodyPart } from "@/lib/body-parts";
import { PHOTO_BUCKET, PHOTO_TYPES, photoProblem } from "@/lib/photos";

// 오류가 난 칸. 화면이 그 칸 테두리를 빨갛게 하고 칸 바로 아래에 문구를 보여요 (design.md 3-4)
// 없으면 칸과 상관없는 오류 → [저장] 버튼 위에 보여요
export type CardFormField = "name" | "body_parts" | "photo";

// 화면에 돌려줄 값: 오류 문구 + 오류 난 칸 + 적은 내용(오류가 나도 다시 채우려고)
export type CardFormState = {
  message: string;
  field?: CardFormField;
  values: {
    name: string;
    bodyParts: string[];
    description: string;
    caution: string;
  };
};

type Supabase = Awaited<ReturnType<typeof createClient>>;

// 카드 적기(S2)·고치기(S8)가 함께 쓰는 입력 검사.
// 문제가 있으면 message, 없으면 저장할 값을 돌려줘요.
function readCardForm(formData: FormData) {
  const values = {
    name: String(formData.get("name") ?? "").trim(),
    bodyParts: formData.getAll("body_parts").map(String),
    description: String(formData.get("description") ?? "").trim(),
    caution: String(formData.get("caution") ?? "").trim(),
  };

  if (!values.name) {
    return { values, field: "name", message: "운동 이름을 적어 주세요." } as const;
  }
  const bodyParts = [...new Set(values.bodyParts)].filter(isBodyPart);
  if (bodyParts.length === 0 || bodyParts.length !== values.bodyParts.length) {
    return {
      values,
      field: "body_parts",
      message: "부위를 하나 이상 골라 주세요.",
    } as const;
  }

  // 사진 (비워도 됨). 크기·종류 확인 (S7, decisions 9)
  const photoEntry = formData.get("photo");
  const photo =
    photoEntry instanceof File && photoEntry.size > 0 ? photoEntry : null;
  if (photo) {
    const problem = photoProblem(photo);
    if (problem) return { values, field: "photo", message: problem } as const;
  }

  return { values, message: "", bodyParts, photo } as const;
}

// 사진을 비공개 칸의 path에 올려요. overwrite: 같은 이름이 있으면 덮어쓰기 (S8)
async function uploadPhoto(
  supabase: Supabase,
  path: string,
  photo: File,
  overwrite: boolean,
) {
  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(path, photo, { contentType: photo.type, upsert: overwrite });
  if (error) console.error("[uploadPhoto]", error.message);
  return !error;
}

// 로그인한 사람. 화면을 거치지 않고 요청이 올 수도 있어서 서버에서도 확인해요.
async function requireUser(supabase: Supabase) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return user;
}

// 카드 저장 (S2). 성공하면 홈(/)으로 가요.
export async function createExercise(
  _prev: CardFormState,
  formData: FormData,
): Promise<CardFormState> {
  const supabase = await createClient();
  const user = await requireUser(supabase);

  const form = readCardForm(formData);
  if (form.message) {
    return { message: form.message, field: form.field, values: form.values };
  }
  const { values, bodyParts, photo } = form;

  // 카드 번호를 서버에서 먼저 정해요. 사진 파일 이름에 써야 해서요.
  const exerciseId = crypto.randomUUID();

  // 사진을 비공개 칸에 "내 user_id/카드 id.확장자"로 올리기
  let photoPath: string | null = null;
  if (photo) {
    photoPath = `${user.id}/${exerciseId}.${PHOTO_TYPES[photo.type]}`;
    if (!(await uploadPhoto(supabase, photoPath, photo, false))) {
      return {
        field: "photo",
        message: "사진을 올리지 못했어요. 잠시 뒤 다시 해 주세요.",
        values,
      };
    }
  }

  // 저장. 주인(user_id)은 화면에서 받지 않고 로그인한 사람으로 넣어요.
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

// 카드 고치기 (S8). 성공하면 그 카드 화면으로 가요.
// exerciseId는 화면에서 bind로 넘겨요. 내 카드인지는 서버가 다시 확인해요.
export async function updateExercise(
  exerciseId: string,
  _prev: CardFormState,
  formData: FormData,
): Promise<CardFormState> {
  const supabase = await createClient();
  const user = await requireUser(supabase);

  const form = readCardForm(formData);
  if (form.message) {
    return { message: form.message, field: form.field, values: form.values };
  }
  const { values, bodyParts, photo } = form;

  // 내 카드인지 확인 (남의 카드는 RLS 때문에 결과가 없어요)
  const { data: card } = await supabase
    .from("exercises")
    .select("id, photo_path")
    .eq("id", exerciseId)
    .maybeSingle();
  if (!card) return { message: "카드를 찾을 수 없어요.", values };

  // 사진을 바꾸면: 이미 사진이 있으면 같은 이름으로 덮어쓰고, 없으면 새로 올려요.
  // (사진 종류는 저장소가 따로 기억해서, 이름의 확장자가 달라도 제대로 보여요)
  let photoPath = card.photo_path as string | null;
  if (photo) {
    const overwrite = Boolean(photoPath);
    photoPath ??= `${user.id}/${card.id}.${PHOTO_TYPES[photo.type]}`;
    if (!(await uploadPhoto(supabase, photoPath, photo, overwrite))) {
      return {
        field: "photo",
        message: "사진을 올리지 못했어요. 잠시 뒤 다시 해 주세요.",
        values,
      };
    }
  }

  // 고칠 수 있는 칸만 바꿔요. 주인(user_id)은 바꾸지 않아요.
  // select: 실제로 고쳐진 줄을 돌려받아요. 권한(RLS)이 없으면 오류 없이 0줄이라 따로 확인해요.
  const { data: updated, error } = await supabase
    .from("exercises")
    .update({
      name: values.name,
      body_parts: bodyParts,
      description: values.description || null,
      caution: values.caution || null,
      photo_path: photoPath,
      updated_at: new Date().toISOString(),
    })
    .eq("id", card.id)
    .select("id");

  if (error || !updated?.length) {
    console.error("[updateExercise]", error?.code, error?.message ?? "0 rows");
    return { message: "저장하지 못했어요. 다시 눌러 주세요.", values };
  }

  revalidatePath("/", "layout");
  redirect(`/cards/${card.id}`);
}
