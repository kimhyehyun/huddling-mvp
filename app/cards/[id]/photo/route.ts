import { createClient } from "@/lib/supabase/server";
import { PHOTO_BUCKET } from "@/lib/photos";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 카드 사진 주소 (/cards/[id]/photo). 열 때마다 확인해요 (S7):
// 1) 로그인했는지 2) 내 카드인지(RLS) 3) 내 폴더의 사진인지(저장소 RLS)
// 하나라도 아니면 404. 다른 계정은 주소를 알아도 사진을 못 봐요.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/cards/[id]/photo">,
) {
  const { id } = await params;
  if (!UUID.test(id)) return notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return notFound();

  // 내 카드의 사진 위치 (남의 카드는 RLS 때문에 결과 없음)
  const { data: card } = await supabase
    .from("exercises")
    .select("photo_path")
    .eq("id", id)
    .maybeSingle();
  if (!card?.photo_path) return notFound();

  // 비공개 칸에서 사진 읽기 (내 폴더만 읽을 수 있음)
  const { data: photo, error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .download(card.photo_path);
  if (error || !photo) {
    console.error("[cardPhoto]", error?.message);
    return notFound();
  }

  return new Response(photo, {
    headers: {
      "Content-Type": photo.type || "application/octet-stream",
      // 브라우저·중간 서버에 저장해 두지 않아요. 같은 컴퓨터에서 계정을 바꿔도 남지 않게.
      "Cache-Control": "private, no-store",
    },
  });
}

function notFound() {
  return new Response("Not found", {
    status: 404,
    headers: { "Cache-Control": "private, no-store" },
  });
}
