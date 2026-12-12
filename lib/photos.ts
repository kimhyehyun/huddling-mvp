// 카드 사진 규칙 (decisions 9, S7). 화면과 서버가 함께 써요.
// DB 규칙(supabase/migrations/..._add_exercise_photos.sql)의 값과 같아야 해요.

export const PHOTO_BUCKET = "exercise-photos";

// 4MB (배포 서버 요청 크기 제한 약 4.5MB 때문에 5MB → 4MB, 가정)
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
export const MAX_PHOTO_LABEL = "4MB";

// 받는 사진 종류 → 저장할 때 붙일 확장자
export const PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export const PHOTO_ACCEPT = Object.keys(PHOTO_TYPES).join(",");

// 사진 확인. 문제가 없으면 빈 문자열, 있으면 안내 문구를 돌려줘요.
export function photoProblem(file: { size: number; type: string }): string {
  if (!(file.type in PHOTO_TYPES)) {
    return "사진 파일(JPG·PNG·WEBP·GIF)만 올릴 수 있어요.";
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return `사진은 ${MAX_PHOTO_LABEL} 이하만 올릴 수 있어요.`;
  }
  return "";
}
