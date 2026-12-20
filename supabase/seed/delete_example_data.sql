-- 예시 데이터 한 번에 지우기 (운동복습핏)
-- Supabase 대시보드 → SQL Editor에 붙여 넣고 [Run]으로 실행해요.
--
-- '만든 때'가 2001-01-01인 카드(= example_data.sql로 넣은 카드)만 지워요.
-- 체크 기록(workout_logs)은 카드를 지우면 DB가 함께 지워요 (on delete cascade).
-- 직접 적은 진짜 카드는 날짜가 달라서 지워지지 않아요.
-- 예시 카드에는 사진이 없어서 사진 저장소는 건드리지 않아요.

-- 1) 먼저 무엇이 지워질지 확인 (예시 카드 8장이 보이면 정상)
select name, body_parts, created_at
from public.exercises
where created_at = '2001-01-01 00:00:00+09';

-- 2) 지우기
delete from public.exercises
where created_at = '2001-01-01 00:00:00+09';
