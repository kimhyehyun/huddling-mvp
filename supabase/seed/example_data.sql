-- 키스크린 확인용 예시 데이터 (운동복습핏)
-- Supabase 대시보드 → SQL Editor에 붙여 넣고 [Run]으로 실행해요.
-- 지우기: supabase/seed/delete_example_data.sql
--
-- ⚠️ 실행 전: 아래 '내이메일@example.com'을 내 로그인 이메일로 바꿔요. (바꾼 채로 GitHub에 올리지 않기)
--
-- 표 구조는 바꾸지 않아요. 예시 카드는 '만든 때'(created_at)를 2001-01-01로 넣어서
-- 나중에 그 날짜인 카드만 골라 지워요. (화면에는 '만든 때'가 안 보여요)
-- 체크 날짜는 실행한 날(한국 날짜) 기준이에요. 하루가 지나면 "오늘" → "어제"처럼 바뀌어요.
--
-- 화면에서 보이는 것 (부위별 목록의 날짜 배지)
--   스미스머신 스쿼트  하체·엉덩이  ✓ 오늘 (청록)   주의할 점 있음
--   루마니안 데드리프트 하체·엉덩이  어제
--   케이블 푸시다운    팔           3일 전
--   랫풀다운           등           5일 전
--   숄더 프레스        어깨         14일 전 (노랑)
--   시티드 로우        등           23일 전 (노랑)
--   덤벨 벤치프레스    가슴         아직 안 함 (노랑) 주의할 점 있음
--   힙 어브덕션        엉덩이       아직 안 함 (노랑) 설명·주의할 점 없음 → 빈 칸 숨김 확인
--   복부               카드 없음 → "이 부위에 적은 카드가 없어요" 확인

do $$
declare
  my_email   text := '내이메일@example.com';  -- ← 여기만 바꿔요
  me         uuid;
  today      date := (now() at time zone 'Asia/Seoul')::date;  -- 한국 날짜 (decisions 10)
  seed_mark  timestamptz := '2001-01-01 00:00:00+09';           -- 예시 데이터 표시
  c          uuid;
begin
  select id into me from auth.users where email = my_email;
  if me is null then
    raise exception '이 이메일로 가입한 계정이 없어요: %', my_email;
  end if;

  -- 두 번 실행해서 카드가 두 벌 생기지 않게 막아요
  if exists (select 1 from public.exercises where user_id = me and created_at = seed_mark) then
    raise exception '예시 데이터가 이미 있어요. 먼저 delete_example_data.sql로 지워 주세요.';
  end if;

  -- 1) 오늘 함 + 지난 기록 2번
  insert into public.exercises (user_id, name, body_parts, description, caution, created_at)
  values (me, '스미스머신 스쿼트', array['legs','glutes'],
          E'발을 어깨너비로 벌리고 엉덩이를 뒤로 빼며 앉아요.\n허벅지가 바닥과 나란할 때까지 내려가요.',
          '무릎이 안으로 모이지 않게', seed_mark)
  returning id into c;
  insert into public.workout_logs (user_id, exercise_id, done_on)
  values (me, c, today), (me, c, today - 7), (me, c, today - 15);

  -- 2) 어제
  insert into public.exercises (user_id, name, body_parts, description, caution, created_at)
  values (me, '루마니안 데드리프트', array['legs','glutes'],
          E'무릎을 살짝 굽힌 채 엉덩이를 뒤로 밀며 바를 내려요.\n허벅지 뒤가 당기면 올라와요.',
          '허리가 둥글게 말리지 않게', seed_mark)
  returning id into c;
  insert into public.workout_logs (user_id, exercise_id, done_on)
  values (me, c, today - 1), (me, c, today - 9);

  -- 3) 3일 전
  insert into public.exercises (user_id, name, body_parts, description, caution, created_at)
  values (me, '케이블 푸시다운', array['arms'],
          '팔꿈치를 옆구리에 붙이고 손만 아래로 밀어요.', null, seed_mark)
  returning id into c;
  insert into public.workout_logs (user_id, exercise_id, done_on)
  values (me, c, today - 3);

  -- 4) 5일 전
  insert into public.exercises (user_id, name, body_parts, description, caution, created_at)
  values (me, '랫풀다운', array['back'],
          '가슴을 펴고 바를 쇄골 쪽으로 당겨요.', '반동으로 당기지 않기', seed_mark)
  returning id into c;
  insert into public.workout_logs (user_id, exercise_id, done_on)
  values (me, c, today - 5), (me, c, today - 12);

  -- 5) 14일 전 (노랑 기준 딱 걸치는 날)
  insert into public.exercises (user_id, name, body_parts, description, caution, created_at)
  values (me, '숄더 프레스', array['shoulders'],
          '덤벨을 귀 옆에서 머리 위로 밀어 올려요.', null, seed_mark)
  returning id into c;
  insert into public.workout_logs (user_id, exercise_id, done_on)
  values (me, c, today - 14);

  -- 6) 23일 전
  insert into public.exercises (user_id, name, body_parts, description, caution, created_at)
  values (me, '시티드 로우', array['back'],
          '등을 곧게 세우고 손잡이를 배꼽 쪽으로 당겨요.', null, seed_mark)
  returning id into c;
  insert into public.workout_logs (user_id, exercise_id, done_on)
  values (me, c, today - 23);

  -- 7) 아직 안 함 (기록 없음)
  insert into public.exercises (user_id, name, body_parts, description, caution, created_at)
  values (me, '덤벨 벤치프레스', array['chest'],
          '덤벨을 가슴 옆에서 위로 밀어 올려요.', '어깨가 앞으로 말리지 않게', seed_mark);

  -- 8) 아직 안 함 + 설명·주의할 점 없음 (빈 칸 숨김 확인)
  insert into public.exercises (user_id, name, body_parts, description, caution, created_at)
  values (me, '힙 어브덕션', array['glutes'], null, null, seed_mark);

  raise notice '예시 카드 8장과 체크 기록을 넣었어요.';
end $$;
