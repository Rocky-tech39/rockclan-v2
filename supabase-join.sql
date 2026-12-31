-- RockClan Records v2 — 클랜 가입 신청 테이블
-- Supabase 대시보드(rockclan-ELO) → SQL Editor → New query → 전체 붙여넣고 Run
-- 신청은 누구나 넣을 수 있고, 읽기·처리·삭제는 운영진 로그인(is_admin())만 가능
begin;

create table join_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  game_id text not null check (char_length(game_id) between 2 and 20 and game_id !~ '[\s,]'),
  race text not null check (race in ('Protoss','Terran','Zerg','Random')),
  skill text not null check (char_length(btrim(skill)) between 1 and 200),
  contact text not null check (char_length(btrim(contact)) between 1 and 40),
  message text not null default '' check (char_length(message) <= 500),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  handled_by text,
  handled_at timestamptz
);
-- 같은 아이디로 대기 중인 신청은 하나만
create unique index join_requests_one_pending on join_requests (lower(game_id)) where status = 'pending';

alter table join_requests enable row level security;
revoke all on join_requests from anon, authenticated;
grant insert (game_id, race, skill, contact, message) on join_requests to anon, authenticated;
grant select, update, delete on join_requests to authenticated;

create policy "apply" on join_requests for insert to anon, authenticated with check (status = 'pending');
create policy "admin read joins" on join_requests for select to authenticated using (is_admin());
create policy "admin update joins" on join_requests for update to authenticated using (is_admin()) with check (is_admin());
create policy "admin delete joins" on join_requests for delete to authenticated using (is_admin());

-- 도배 방지: 전체 합쳐 1시간에 20건까지
create function join_requests_limit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.join_requests where created_at > now() - interval '1 hour') >= 20 then
    raise exception 'too_many_requests';
  end if;
  return new;
end $$;
revoke execute on function join_requests_limit() from public, anon, authenticated;
create trigger join_requests_limit before insert on join_requests for each row execute function join_requests_limit();

commit;
