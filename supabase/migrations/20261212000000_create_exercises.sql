-- S2. 운동 카드 적기: exercises 표 + 권한(RLS)
-- 카드 1장 = 운동 1개. 주인(user_id)만 읽고 만들 수 있어요.
-- 고치기 규칙은 S8, 지우기 규칙은 만들지 않아요 (decisions 8).

create table public.exercises (
  id          uuid primary key default gen_random_uuid(),
  -- 주인: 로그인한 사람. 서버에서도 넣고, 빠지면 DB가 로그인한 사람으로 채워요.
  user_id     uuid not null default auth.uid()
              references auth.users (id) on delete cascade,
  -- 운동 이름: 필수, 빈칸만 있으면 안 돼요.
  name        text not null
              check (length(btrim(name)) > 0),
  -- 부위: 1개 이상, 정해진 7개 값만 (decisions 5, 6)
  body_parts  text[] not null
              check (
                cardinality(body_parts) >= 1
                and body_parts <@ array['legs', 'glutes', 'back', 'chest', 'shoulders', 'arms', 'abs']::text[]
              ),
  description text,   -- 동작 설명 (비워도 됨)
  caution     text,   -- 주의할 점 (비워도 됨)
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 내 카드만 빨리 찾도록
create index exercises_user_id_idx on public.exercises (user_id);

-- 권한: 줄마다 "주인만 접근"
alter table public.exercises enable row level security;

create policy "내 카드만 읽기"
  on public.exercises for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "내 카드만 만들기"
  on public.exercises for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- 로그인한 사람에게만 읽기·만들기 허용 (로그인 안 한 사람은 표 자체를 못 써요)
revoke all on public.exercises from anon;
grant select, insert on public.exercises to authenticated;
