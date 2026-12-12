// 부위 7개 (decisions 6). 값은 DB에 저장하는 영어 이름, label은 화면에 보이는 이름이에요.
// DB 규칙(supabase/migrations/..._create_exercises.sql)의 목록과 같아야 해요.
export const BODY_PARTS = [
  { value: "legs", label: "하체(허벅지)" },
  { value: "glutes", label: "엉덩이" },
  { value: "back", label: "등" },
  { value: "chest", label: "가슴" },
  { value: "shoulders", label: "어깨" },
  { value: "arms", label: "팔" },
  { value: "abs", label: "복부" },
] as const;

export type BodyPart = (typeof BODY_PARTS)[number]["value"];

const VALUES: readonly string[] = BODY_PARTS.map((p) => p.value);

export function isBodyPart(value: string): value is BodyPart {
  return VALUES.includes(value);
}

// 부위별 목록 주소(/parts/[part])에 쓸 수 있는 값: 부위 7개 + "all"(전체 보기)
export const ALL_PARTS = "all";
export type PartFilter = BodyPart | typeof ALL_PARTS;

export function isPartFilter(value: string): value is PartFilter {
  return value === ALL_PARTS || isBodyPart(value);
}

export function partFilterLabel(filter: PartFilter): string {
  if (filter === ALL_PARTS) return "전체 보기";
  return BODY_PARTS.find((p) => p.value === filter)!.label;
}
