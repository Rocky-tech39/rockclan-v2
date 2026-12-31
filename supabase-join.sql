-- RockClan Records v2 — 가입 신청 + 신규인원 티어 배치
-- Supabase 대시보드(rockclan-ELO) → SQL Editor → New query → 전체 붙여넣고 Run (한 번만)
-- 신청서 원본: 넣기는 누구나, 읽기·처리·삭제는 운영진 로그인(is_admin())만
-- 배치가 시작된 신청은 연락처·메모를 뺀 항목만 placement_board로 공개
begin;

create table join_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  game_id text not null check (char_length(game_id) between 2 and 20 and game_id !~ '[\s,]'),
  race text not null check (race in ('Protoss','Terran','Zerg','Random')),
  main_type text not null check (main_type in ('개인전','팀플','둘 다')),
  ladder text not null check (char_length(btrim(ladder)) between 1 and 100),
  play_time text not null check (char_length(btrim(play_time)) between 1 and 100),
  contact text not null check (char_length(btrim(contact)) between 1 and 40),
  source text not null default '' check (char_length(source) <= 100),
  message text not null default '' check (char_length(message) <= 500),
  -- pending 접수 → testing 배치 진행 → approved 가입·티어 확정 / rejected 거절
  status text not null default 'pending' check (status in ('pending','testing','approved','rejected')),
  tier text check (tier in ('Stone','Bronze','Silver','Gold','Diamond','Legend')),
  handled_by text,
  handled_at timestamptz,
  check (status <> 'approved' or tier is not null)
);
create unique index join_requests_one_open on join_requests (lower(game_id)) where status in ('pending','testing');

-- 테스터 지원 (카페 댓글 지원을 대신함)
create table placement_testers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  request_id uuid not null references join_requests(id) on delete cascade,
  tester text not null check (char_length(btrim(tester)) between 1 and 40),
  unique (request_id, tester)
);

-- 배치 경기 결과 (한 줄 = 한 세트)
create table placement_sets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  request_id uuid not null references join_requests(id) on delete cascade,
  opponent text not null check (char_length(btrim(opponent)) between 1 and 40),
  map text not null check (char_length(btrim(map)) between 1 and 40),
  applicant_won boolean not null,
  observer text not null default '' check (char_length(observer) <= 80),
  replay text not null default '' check (replay = '' or (replay ~ '^https://[^\s]+$' and char_length(replay) <= 300)),
  recorded_by text not null check (char_length(btrim(recorded_by)) between 1 and 40)
);

alter table join_requests enable row level security;
alter table placement_testers enable row level security;
alter table placement_sets enable row level security;
revoke all on join_requests, placement_testers, placement_sets from anon, authenticated;

grant insert (game_id, race, main_type, ladder, play_time, contact, source, message) on join_requests to anon, authenticated;
grant select, update, delete on join_requests to authenticated;
create policy "apply" on join_requests for insert to anon, authenticated with check (status = 'pending');
create policy "admin read joins" on join_requests for select to authenticated using (is_admin());
create policy "admin update joins" on join_requests for update to authenticated using (is_admin()) with check (is_admin());
create policy "admin delete joins" on join_requests for delete to authenticated using (is_admin());

-- 공개용: 배치 진행 중이거나 최근 30일 안에 티어가 확정된 신청. 연락처·가입 경로·메모는 넣지 않음
create view placement_board as
  select id, created_at, game_id, race, main_type, ladder, play_time, status, tier, handled_at
  from join_requests
  where status = 'testing' or (status = 'approved' and handled_at > now() - interval '30 days');
revoke all on placement_board from anon, authenticated;
grant select on placement_board to anon, authenticated;

grant select on placement_testers, placement_sets to anon, authenticated;
grant insert on placement_testers, placement_sets to anon, authenticated;
grant delete on placement_testers, placement_sets to authenticated;
create policy "read testers" on placement_testers for select using (true);
create policy "read sets" on placement_sets for select using (true);
create policy "volunteer" on placement_testers for insert to anon, authenticated
  with check (exists (select 1 from placement_board b where b.id = request_id and b.status = 'testing'));
create policy "record set" on placement_sets for insert to anon, authenticated
  with check (exists (select 1 from placement_board b where b.id = request_id and b.status = 'testing'));
create policy "admin delete testers" on placement_testers for delete to authenticated using (is_admin());
create policy "admin delete sets" on placement_sets for delete to authenticated using (is_admin());

-- 도배 방지: 신청은 전체 1시간 20건, 테스터는 신청마다 20명, 세트는 신청마다 30개까지
create function join_flow_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'join_requests' then
    if (select count(*) from public.join_requests where created_at > now() - interval '1 hour') >= 20 then raise exception 'too_many_requests'; end if;
  elsif tg_table_name = 'placement_testers' then
    if (select count(*) from public.placement_testers t where t.request_id = new.request_id) >= 20 then raise exception 'too_many_requests'; end if;
  elsif (select count(*) from public.placement_sets s where s.request_id = new.request_id) >= 30 then raise exception 'too_many_requests';
  end if;
  return new;
end $$;
revoke execute on function join_flow_limit() from public, anon, authenticated;
create trigger join_flow_limit before insert on join_requests for each row execute function join_flow_limit();
create trigger join_flow_limit before insert on placement_testers for each row execute function join_flow_limit();
create trigger join_flow_limit before insert on placement_sets for each row execute function join_flow_limit();

commit;
