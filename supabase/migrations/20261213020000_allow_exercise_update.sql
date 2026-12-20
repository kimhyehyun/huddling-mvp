-- S8. 카드 고치기: exercises 고치기 권한 + 사진 덮어쓰기 권한
-- 같은 운동을 다음 회차에 다시 배우면 카드를 고쳐서 덧붙여요 (decisions 7, 8).
-- 지우기 규칙은 여전히 만들지 않아요.

-- 1) 카드 고치기: 내 카드만, 고친 뒤에도 주인은 나여야 해요
create policy "내 카드만 고치기"
  on public.exercises for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Supabase는 새 표에 로그인한 사람에게 모든 권한을 자동으로 줘요 (가정).
-- 그 넓은 권한을 먼저 빼고, 필요한 것만 다시 줘요. 이미 없으면 그냥 지나가요.
-- workout_logs는 체크 취소에 지우기(delete)를 써서 남겨 둬요.
revoke update, delete, truncate, references, trigger on public.exercises from authenticated;
revoke update, truncate, references, trigger on public.workout_logs from authenticated;

-- 고칠 수 있는 칸만 허용해요. id·user_id·created_at은 못 바꿔요 (주인은 못 바꿈).
grant update (name, body_parts, description, caution, photo_path, updated_at)
  on public.exercises to authenticated;

-- 2) 사진 바꾸기(같은 이름으로 덮어쓰기): 내 user_id 폴더만
create policy "내 폴더 사진만 바꾸기"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'exercise-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'exercise-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
