-- S5. 오늘 했어요 체크: workout_logs 표 + 권한(RLS)
-- "오늘 했어요"를 누르면 1줄 생기고, 다시 누르면 지워져요 (decisions 12).
-- 날짜(done_on)는 한국 날짜이고 서버가 정해요 (decisions 10, 13).

create table public.workout_logs (
  id          uuid primary key default gen_random_uuid(),
  -- 주인: 로그인한 사람
  user_id     uuid not null default auth.uid()
              references auth.users (id) on delete cascade,
  -- 어느 카드
  exercise_id uuid not null
              references public.exercises (id) on delete cascade,
  -- 운동한 날 (한국 날짜)
  done_on     date not null,
  created_at  timestamptz not null default now(),
  -- 같은 카드는 하루에 1줄만
  unique (exercise_id, done_on)
);

-- 내 기록을 카드별로 빨리 찾도록
create index workout_logs_user_exercise_idx
  on public.workout_logs (user_id, exercise_id);

-- 권한: 줄마다 "주인만 접근"
alter table public.workout_logs enable row level security;

create policy "내 기록만 읽기"
  on public.workout_logs for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 만들 때: 주인이 나이고, 그 카드도 내 카드여야 해요
create policy "내 카드에만 기록 만들기"
  on public.workout_logs for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.exercises e
      where e.id = exercise_id
        and e.user_id = (select auth.uid())
    )
  );

-- 체크 취소(다시 누르기)용
create policy "내 기록만 지우기"
  on public.workout_logs for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 로그인한 사람에게만 읽기·만들기·지우기 허용. 고치기는 없어요.
revoke all on public.workout_logs from anon;
grant select, insert, delete on public.workout_logs to authenticated;
