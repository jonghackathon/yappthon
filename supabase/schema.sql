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

-- ───────────── 발표용: QR 입장 대기 줄과 자리 ─────────────
-- 트리에 걸리는 사람은 바로 members에 들어가지 않고 tree_queue에 대기표를 받는다.
-- tree_tick이 트리마다 잠금을 잡고 순서대로 한 명씩 members와 pairs로 옮긴다.
-- 그래서 동시에 몰려도 정원을 넘지 않고, 먼저 온 사람이 먼저 들어간다.

-- 발표장 자리. 몇 조(1~30)의 몇 번째(1~4) 자리인지. 인스타로 들어오면 null
alter table members add column if not exists team smallint check (team between 1 and 30);
alter table members add column if not exists seat smallint check (seat between 1 and 4);
create unique index if not exists members_seat on members (room_id, team, seat) where team is not null;

-- 마지막으로 사람을 들여보낸 시각. 대기 줄이 길수록 빨리 들여보낸다
alter table rooms add column if not exists last_admit_at timestamptz;

create table if not exists tree_queue (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms (id) on delete cascade,
  -- 대기 번호. 작을수록 먼저 들어간다
  turn bigint generated always as identity,
  -- waiting 기다리는 중, in 들어감, full 정원이 차서 못 들어감
  status text not null default 'waiting' check (status in ('waiting', 'in', 'full')),
  nickname text not null check (char_length(nickname) between 1 and 12),
  element text not null check (element in ('tree', 'fire', 'cookie', 'bell', 'snow')),
  counts jsonb not null,
  day_pillar text not null check (char_length(day_pillar) = 2),
  plan text not null default '' check (char_length(plan) <= 40),
  token_hash text not null,
  team smallint check (team between 1 and 30),
  seat smallint check (seat between 1 and 4),
  -- 주인과의 궁합. 대기표를 줄 때 서버가 미리 계산한다
  score int not null check (score between 0 and 100),
  couple_name text not null,
  good_reason text not null,
  bad_reason text not null,
  member_id uuid references members (id) on delete set null,
  -- 고른 자리를 먼저 온 사람이 가져가서 자리 없이 들어갔으면 true
  seat_lost boolean not null default false,
  created_at timestamptz not null default now(),
  unique (room_id, token_hash)
);
create index if not exists tree_queue_wait on tree_queue (room_id, status, turn);
alter table tree_queue enable row level security;

-- 대기 줄에서 들어갈 차례가 된 사람을 들여보낸다. 들여보낸 사람 수를 돌려준다.
-- 여러 서버가 동시에 불러도 트리마다 잠금을 잡아서 한 번에 하나만 돈다.
create or replace function tree_tick(p_room uuid, p_capacity int default 100)
returns int
language plpgsql
as $$
declare
  v_owner uuid;
  v_last timestamptz;
  v_waiting int;
  v_gap double precision;
  v_allow int;
  v_count int;
  v_done int := 0;
  v_member uuid;
  v_team smallint;
  v_seat smallint;
  v_lost boolean;
  q tree_queue;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_room::text, 7));

  select owner_id, last_admit_at into v_owner, v_last from rooms where id = p_room and kind = 'tree';
  if v_owner is null then return 0; end if;

  select count(*) into v_waiting from tree_queue where room_id = p_room and status = 'waiting';
  if v_waiting = 0 then return 0; end if;

  -- 정원이 찼으면 남은 사람에게 바로 알려준다.
  select count(*) into v_count from members where room_id = p_room;
  -- 동시에 몰려 정원보다 많이 줄을 섰으면, 넘친 사람에게 기다리지 않게 바로 알려준다.
  update tree_queue set status = 'full'
  where id in (
    select id from tree_queue where room_id = p_room and status = 'waiting'
    order by turn offset greatest(p_capacity - v_count, 0)
  );
  if v_count >= p_capacity then return 0; end if;

  -- 줄이 길면 0.12초, 보통 0.25초, 한가하면 0.5초에 한 명씩. 한 번에 최대 5명.
  -- 100명이 한꺼번에 와도 20초 안에 모두 들어간다.
  v_gap := case when v_waiting > 30 then 0.12 when v_waiting > 10 then 0.25 else 0.5 end;
  v_allow := case when v_last is null then 5
    else least(5, floor(extract(epoch from clock_timestamp() - v_last) / v_gap)::int) end;
  if v_allow <= 0 then return 0; end if;

  for q in
    select * from tree_queue where room_id = p_room and status = 'waiting' order by turn limit v_allow
  loop
    if v_count >= p_capacity then
      update tree_queue set status = 'full' where id = q.id;
      continue;
    end if;

    v_team := q.team;
    v_seat := q.seat;
    v_lost := false;
    if v_team is not null and exists (
      select 1 from members where room_id = p_room and team = v_team and seat = v_seat
    ) then
      v_team := null;
      v_seat := null;
      v_lost := true;
    end if;

    insert into members (room_id, nickname, element, counts, day_pillar, plan, token_hash, team, seat)
    values (p_room, q.nickname, q.element, q.counts, q.day_pillar, q.plan, q.token_hash, v_team, v_seat)
    returning id into v_member;

    insert into pairs (room_id, kind, a_id, b_id, score, couple_name, good_reason, bad_reason)
    values (p_room, 'tree', v_owner, v_member, q.score, q.couple_name, q.good_reason, q.bad_reason);

    update tree_queue set status = 'in', member_id = v_member, seat_lost = v_lost where id = q.id;
    v_count := v_count + 1;
    v_done := v_done + 1;
  end loop;

  update rooms set last_admit_at = clock_timestamp() where id = p_room;
  return v_done;
end;
$$;

-- 브라우저 키로는 부를 수 없고 서버의 비밀 키로만 부른다.
revoke execute on function tree_tick(uuid, int) from public, anon, authenticated;
grant execute on function tree_tick(uuid, int) to service_role;

-- ───────────── 간단 회원(비밀번호) 및 양방향 매칭 ─────────────
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  login_id text not null unique check (char_length(login_id) between 2 and 20),
  password_hash text not null,
  nickname text not null check (char_length(nickname) between 1 and 12),
  element text not null check (element in ('tree', 'fire', 'cookie', 'bell', 'snow')),
  counts jsonb not null,
  day_pillar text not null check (char_length(day_pillar) = 2),
  contact text not null default '' check (char_length(contact) <= 80),
  matching_open boolean not null default true,
  tree_code text,
  session_hash text,
  created_at timestamptz not null default now()
);
create index if not exists users_session on users (session_hash) where session_hash is not null;
create index if not exists users_matching on users (matching_open, created_at desc);

create table if not exists match_requests (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references users (id) on delete cascade,
  to_user_id uuid not null references users (id) on delete cascade,
  score int not null check (score between 0 and 100),
  couple_name text not null,
  good_reason text not null,
  bad_reason text not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  unique (from_user_id, to_user_id)
);
create index if not exists match_requests_to on match_requests (to_user_id, status, created_at desc);
create index if not exists match_requests_from on match_requests (from_user_id, status, created_at desc);

-- 내 트리 모아보기: 회원이 만든 트리(owner)와 걸린 트리(guest)
create table if not exists user_trees (
  user_id uuid not null references users (id) on delete cascade,
  room_id uuid not null references rooms (id) on delete cascade,
  role text not null check (role in ('owner', 'guest')),
  created_at timestamptz not null default now(),
  primary key (user_id, room_id)
);
create index if not exists user_trees_user on user_trees (user_id, created_at desc);

alter table users enable row level security;
alter table match_requests enable row level security;
alter table user_trees enable row level security;

-- Supabase API가 새 함수를 바로 알아보게 한다.
notify pgrst, 'reload schema';
