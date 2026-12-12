-- S7. 카드에 사진 붙이기: photo_path 칸 + 비공개 사진 칸(버킷) + 저장소 권한(RLS)
-- 사진은 카드당 1장, 4MB 이하, 이미지 파일만 (decisions 9).
-- 파일 이름: "내 user_id/카드 id.확장자" → 첫 번째 폴더 이름이 주인이에요.

-- 1) 카드에 사진 위치 칸 (비워도 됨)
alter table public.exercises
  add column photo_path text;

-- 2) 비공개 사진 칸: 공개 주소 없음, 4MB(4 * 1024 * 1024) 제한, 이미지만
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'exercise-photos',
  'exercise-photos',
  false,
  4194304,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
);

-- 3) 저장소 권한: 내 user_id 폴더에만 올리고 읽을 수 있어요.
--    고치기·지우기 규칙은 만들지 않아요 (decisions 8).
create policy "내 폴더에만 사진 올리기"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'exercise-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "내 폴더 사진만 읽기"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'exercise-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
