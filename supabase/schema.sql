-- Supabase SQL Editor에 통째로 붙여넣고 실행한다. 여러 번 실행해도 된다.
-- 서버는 비밀 키로만 접근한다. 모든 테이블에 RLS를 켜고 정책은 만들지 않아서 브라우저에서는 읽을 수 없다.
-- 생일은 어디에도 저장하지 않는다. 사주 결과(사물, 기운 개수, 태어난 날의 기둥)만 저장한다.

-- 방(단톡방 순위)과 트리(인스타 링크)를 한 테이블에 둔다.
create table if not exists rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  kind text not null check (kind in ('room', 'tree')),
  name text not null,
  -- 트리 주인. 방은 null
  owner_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms (id) on delete cascade,
  -- 들어온 순서. 동점이면 먼저 들어온 쪽이 위다
  seq bigint generated always as identity,
  nickname text not null check (char_length(nickname) between 1 and 12),
  element text not null check (element in ('tree', 'fire', 'cookie', 'bell', 'snow')),
  counts jsonb not null,
  -- 태어난 날의 기둥 두 글자. 결과지 계산에만 쓰고 응답에는 넣지 않는다
  day_pillar text not null check (char_length(day_pillar) = 2),
  plan text not null default '' check (char_length(plan) <= 40),
  -- 쿠키에 넣은 토큰의 sha256. 토큰 원문은 저장하지 않는다
  token_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists members_room on members (room_id, seq);
create index if not exists members_token on members (room_id, token_hash);

-- 궁합은 들어올 때 한 번 계산해 저장한다. 같은 두 사람은 언제 봐도 같은 점수다.
create table if not exists pairs (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms (id) on delete cascade,
  kind text not null check (kind in ('room', 'tree')),
  seq bigint generated always as identity,
  -- 방은 먼저 들어온 사람이 a, 트리는 주인이 a
  a_id uuid not null references members (id) on delete cascade,
  b_id uuid not null references members (id) on delete cascade,
  score int not null check (score between 0 and 100),
  couple_name text not null,
  good_reason text not null,
  bad_reason text not null,
  created_at timestamptz not null default now(),
  unique (a_id, b_id)
);
create index if not exists pairs_rank on pairs (room_id, score desc, seq);
create index if not exists pairs_fame on pairs (kind, score desc, seq);

-- AI 결과. 데이트와 미션은 1위 짝마다, 결과지는 짝마다 한 번만 만든다.
create table if not exists ai_results (
  room_id uuid not null references rooms (id) on delete cascade,
  kind text not null check (kind in ('date', 'mission', 'report')),
  pair_id uuid not null references pairs (id) on delete cascade,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  primary key (room_id, kind, pair_id)
);

alter table rooms enable row level security;
alter table members enable row level security;
alter table pairs enable row level security;
alter table ai_results enable row level security;
