-- 별빛공부 부모 연결: 서버 설정 (Supabase SQL Editor에서 한 번만 실행)
-- 표는 잠가 두고 정해진 함수로만 접근해요. 가족 코드를 모르면 아무것도 볼 수 없어요.
create table if not exists public.bb_fam (
  code text primary key,
  pkey_hash text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.bb_kv (
  code text not null references public.bb_fam(code) on delete cascade,
  k text not null,
  v jsonb not null,
  ts timestamptz not null default now(),
  primary key (code, k)
);
create table if not exists public.bb_try (
  code text not null,
  ts timestamptz not null default now()
);
create index if not exists bb_try_idx on public.bb_try(code, ts);
alter table public.bb_fam enable row level security;
alter table public.bb_kv enable row level security;
alter table public.bb_try enable row level security;
revoke all on public.bb_fam, public.bb_kv, public.bb_try from anon, authenticated;

create or replace function public.bb_hash(p_code text, p_pkey text) returns text
language sql immutable as $$ select encode(sha256(convert_to(p_code || ':' || p_pkey, 'utf8')), 'hex') $$;

-- 보호자 확인: 'ok' / 'locked' / 'denied' (틀리면 기록하고, 1시간에 10번 넘게 틀리면 잠가요. 오류로 던지지 않아야 기록이 남아요)
create or replace function public.bb_auth(p_code text, p_pkey text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from bb_try where code = p_code and ts > now() - interval '1 hour') >= 10 then return 'locked'; end if;
  if not exists (select 1 from bb_fam where code = p_code and pkey_hash = bb_hash(p_code, p_pkey)) then
    insert into bb_try(code) values (p_code);
    delete from bb_try where ts < now() - interval '1 day';
    return 'denied';
  end if;
  return 'ok';
end $$;

-- 가족 만들기 (보호자 비밀번호는 해시로만 저장)
create or replace function public.bb_create(p_code text, p_pkey text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if length(p_code) <> 12 or length(p_pkey) < 6 or length(p_pkey) > 60 then raise exception 'bad input'; end if;
  insert into bb_fam(code, pkey_hash) values (p_code, bb_hash(p_code, p_pkey)) on conflict do nothing;
  return found;
end $$;

create or replace function public.bb_exists(p_code text) returns boolean
language sql security definer set search_path = public as $$
  select exists (select 1 from bb_fam where code = p_code) $$;

-- 아이 폰: 학습 요약 올리기 ('sum' 하나만, 별명과 학습 통계만)
create or replace function public.bb_put(p_code text, p_v jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from bb_fam where code = p_code) then raise exception 'no family'; end if;
  if octet_length(p_v::text) > 60000 then raise exception 'too big'; end if;
  insert into bb_kv(code, k, v, ts) values (p_code, 'sum', p_v, now())
  on conflict (code, k) do update set v = excluded.v, ts = now();
end $$;

-- 아이 폰: 칭찬 메시지 읽기
create or replace function public.bb_praises(p_code text) returns jsonb
language sql security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by ts desc), '[]'::jsonb) from (
    select jsonb_build_object('id', substr(k, 8), 'v', v, 'ts', ts) as x, ts
    from bb_kv where code = p_code and k like 'praise:%' order by ts desc limit 20) t $$;

-- 보호자 폰: 요약과 보낸 칭찬 보기
create or replace function public.bb_parent_get(p_code text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text; r jsonb;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  select jsonb_build_object('err', null,
    'sum', (select jsonb_build_object('v', v, 'ts', ts) from bb_kv where code = p_code and k = 'sum'),
    'praises', bb_praises(p_code)) into r;
  return r;
end $$;

-- 보호자 폰: 칭찬 메시지 보내기 (최근 20개만 보관)
create or replace function public.bb_praise(p_code text, p_pkey text, p_id text, p_text text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  if length(p_id) > 20 or length(p_text) < 1 or length(p_text) > 120 then raise exception 'bad input'; end if;
  insert into bb_kv(code, k, v, ts) values (p_code, 'praise:' || p_id, jsonb_build_object('t', p_text), now())
  on conflict do nothing;
  delete from bb_kv where code = p_code and k like 'praise:%' and k not in
    (select k from bb_kv where code = p_code and k like 'praise:%' order by ts desc limit 20);
  return jsonb_build_object('err', null);
end $$;

-- 보호자 폰: 연결 끊고 서버 기록 지우기
create or replace function public.bb_delete(p_code text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  delete from bb_fam where code = p_code;
  return jsonb_build_object('err', null);
end $$;

revoke all on function public.bb_hash(text, text), public.bb_auth(text, text) from public, anon, authenticated;
revoke all on function public.bb_create(text, text), public.bb_exists(text), public.bb_put(text, jsonb), public.bb_praises(text),
  public.bb_parent_get(text, text), public.bb_praise(text, text, text, text), public.bb_delete(text, text) from public;
grant execute on function public.bb_create(text, text), public.bb_exists(text), public.bb_put(text, jsonb), public.bb_praises(text),
  public.bb_parent_get(text, text), public.bb_praise(text, text, text, text), public.bb_delete(text, text) to anon, authenticated;
