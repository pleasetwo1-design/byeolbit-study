-- 12/23 사장님: 아이 폰에서 보낸 링크를 부모님이 열어 동의하면 두 폰이 연결돼요. (parent.sql → pair.sql → cmd.sql 다음에 실행)
-- 부모 폰에서 동의하기 전에는 별명·학년·통계를 저장하지 않음(법무 12/23). 동의하면 바로 연결되고(사장님 12/23), 아이 폰에는 알림이 떠서 거기서 끊을 수 있음.
-- 링크(열쇠 글자)는 해시로만 저장, 30분(부모님이 옆에 계실 때만 쓰는 방식), 한 번만. 예비 번호 6자리도 30분, 한 번만이고 링크와 따로 셈
-- (카카오톡 안에서 링크를 쓴 부모가 설치한 앱에서 한 번 더 연결할 수 있게). 그래서 한 번 보낸 메시지로는 많아야 두 곳까지 연결됨.
-- 주의: goal.sql·done.sql을 나중에 켤 때는 여기서 바꾼 bb_cmd·bb_cleanup·bb_unplink 위에 그 줄만 더할 것.
alter table public.bb_fam add column if not exists agreed_at timestamptz;
alter table public.bb_fam add column if not exists agreed_doc text;
alter table public.bb_fam add column if not exists ask_at timestamptz not null default now();
-- 아이 폰만 아는 열쇠의 해시. 부모 폰은 동의할 때 가족 코드를 받으므로, 코드만으로는 아이 폰이 하는 일을 할 수 없게 함
-- (끊긴 사람이 새 초대를 만들거나 알림을 감추지 못하게, 기획실장 12/23). 예전 집은 아이 폰이 처음 부를 때 정해짐
alter table public.bb_fam add column if not exists ckey_hash text;

-- 부모 폰(한 집에 4대까지). seen = 아이 폰에서 연결 알림을 봄
create table if not exists public.bb_par (
  code text not null references public.bb_fam(code) on delete cascade,
  pkey_hash text not null,
  doc text not null,
  agreed_at timestamptz not null default now(),
  seen boolean not null default false,
  primary key (code, pkey_hash)
);
create table if not exists public.bb_inv (
  code text primary key references public.bb_fam(code) on delete cascade,
  th text unique,
  pc text unique,
  exp timestamptz not null
);
alter table public.bb_par enable row level security;
alter table public.bb_inv enable row level security;
revoke all on public.bb_par, public.bb_inv from public, anon, authenticated;

-- 보호자 확인: 부모 폰 열쇠도 받음
create or replace function public.bb_auth(p_code text, p_pkey text) returns text
language plpgsql security definer set search_path = public as $$
begin
  -- 긴 열쇠가 맞으면 잠금과 상관없이 통과(코드를 아는 다른 사람이 일부러 틀려 잠그지 못하게)
  if exists (select 1 from bb_par where code = p_code and pkey_hash = bb_hash(p_code, p_pkey)) then return 'ok'; end if;
  if (select count(*) from bb_try where code = p_code and ts > now() - interval '1 hour') >= 10 then return 'locked'; end if;
  if not exists (select 1 from bb_fam where code = p_code and pkey_hash = bb_hash(p_code, p_pkey)) then
    insert into bb_try(code) values (p_code);
    delete from bb_try where ts < now() - interval '1 day';
    return 'denied';
  end if;
  return 'ok';
end $$;

-- 아이 폰 확인
create or replace function public.bb_kid(p_code text, p_ck text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_ck is null or length(p_ck) < 24 or length(p_ck) > 60 then return false; end if;
  update bb_fam set ckey_hash = bb_hash(p_code, 'kid:' || p_ck) where code = p_code and ckey_hash is null;
  return exists (select 1 from bb_fam where code = p_code and ckey_hash = bb_hash(p_code, 'kid:' || p_ck));
end $$;

create or replace function public.bb_cleanup() returns void
language sql security definer set search_path = public as $$
  update bb_kv set v = v - 'req' where k = 'sum' and ts < now() - interval '30 days' and v ? 'req';
  delete from bb_kv where k like 'cmd:%' and ts < now() - interval '30 days';
  delete from bb_inv where exp < now();
  -- 7일 안에 동의하지 않은 연결은 지움(예전에 이미 연결해 기록이 있는 집은 남김)
  delete from bb_fam f where f.agreed_at is null and f.ask_at < now() - interval '7 days'
    and not exists (select 1 from bb_kv k where k.code = f.code and k.k = 'sum') $$;

-- 아이 폰: 부모님께 보낼 링크 만들기(새로 만들면 전에 보낸 링크는 못 씀)
create or replace function public.bb_invite(p_code text, p_ck text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t text; c text; n int := 0;
begin
  if p_code !~ '^[a-z0-9]{12}$' or length(p_ck) < 24 then raise exception 'bad input'; end if;
  perform bb_cleanup();
  if not exists (select 1 from bb_fam where code = p_code) then
    if (select count(*) from bb_fam where created_at > now() - interval '10 minutes') >= 200 then return jsonb_build_object('err', 'locked'); end if;
    insert into bb_fam(code, pkey_hash) values (p_code, 'link') on conflict do nothing;
  end if;
  if not bb_kid(p_code, p_ck) then return jsonb_build_object('err', 'denied'); end if;
  if (select count(*) from bb_par where code = p_code) >= 4 then return jsonb_build_object('err', 'full'); end if;
  update bb_fam set ask_at = now() where code = p_code and agreed_at is null;
  t := replace(gen_random_uuid()::text, '-', '');
  delete from bb_inv where code = p_code;
  loop
    c := lpad((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint % 1000000)::text, 6, '0');
    begin
      insert into bb_inv(code, th, pc, exp) values (p_code, bb_hash('inv', t), bb_hash('num', c), now() + interval '30 minutes');
      exit;
    exception when unique_violation then n := n + 1; if n > 20 then raise exception 'busy'; end if;
    end;
  end loop;
  return jsonb_build_object('err', null, 't', t, 'pc', c);
end $$;

-- 링크 열쇠나 6자리 번호로 집 찾기. 번호는 같은 번호로 5번, 전체 10분에 100번 넘게 틀리면 잠금
create or replace function public.bb_inv_find(p_t text) returns text
language plpgsql security definer set search_path = public as $$
declare c text; s text := lower(coalesce(p_t, ''));
begin
  if s ~ '^\d{6}$' then
    if (select count(*) from bb_try where code = 'pair:' || s and ts > now() - interval '10 minutes') >= 5
       or (select count(*) from bb_try where code like 'pair:%' and ts > now() - interval '10 minutes') >= 100 then return 'locked'; end if;
    select code into c from bb_inv where pc = bb_hash('num', s) and exp > now();
    if c is null then insert into bb_try(code) values ('pair:' || s); end if;
  elsif length(s) = 32 then
    select code into c from bb_inv where th = bb_hash('inv', s) and exp > now();
  end if;
  return c;
end $$;

-- 부모 폰: 링크를 쓸 수 있는지 보기(여는 것만으로는 쓴 것이 되지 않음)
create or replace function public.bb_invite_see(p_t text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c text := bb_inv_find(p_t);
begin
  return jsonb_build_object('err', case when c is null then 'gone' when c = 'locked' then 'locked' end);
end $$;

-- 부모 폰: 동의하고 연결하기. 열쇠(p_pkey)는 부모 폰이 만들고 서버에는 해시만 남음
create or replace function public.bb_invite_agree(p_t text, p_pkey text, p_doc text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c text := bb_inv_find(p_t);
begin
  if c is null then return jsonb_build_object('err', 'gone'); end if;
  if c = 'locked' then return jsonb_build_object('err', 'locked'); end if;
  if length(p_pkey) < 20 or length(p_pkey) > 60 or p_doc !~ '^\d{4}-\d\d-\d\d$' then raise exception 'bad input'; end if;
  if (select count(*) from bb_par where code = c) >= 4 then return jsonb_build_object('err', 'full'); end if;
  if length(p_t) = 6 then update bb_inv set pc = null where code = c and pc is not null;
  else update bb_inv set th = null where code = c and th is not null; end if;
  if not found then return jsonb_build_object('err', 'gone'); end if;
  delete from bb_inv where code = c and th is null and pc is null;
  insert into bb_par(code, pkey_hash, doc) values (c, bb_hash(c, p_pkey), p_doc);
  update bb_fam set agreed_doc = case when agreed_at is null then p_doc else agreed_doc end, agreed_at = coalesce(agreed_at, now()) where code = c;
  perform bb_plink_touch(c);
  return jsonb_build_object('err', null, 'code', c);
end $$;

-- 남은 부모 폰이 없으면 서버의 아이 기록과 동의도 지움(pkey_hash가 'link'가 아니면 예전 비밀번호로 연결한 부모 폰이 있는 집)
create or replace function public.bb_wipe_alone(p_code text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from bb_par where code = p_code) or exists (select 1 from bb_fam where code = p_code and pkey_hash <> 'link') then return; end if;
  delete from bb_kv where code = p_code;
  update bb_fam set agreed_at = null, agreed_doc = null, ask_at = now() where code = p_code;
end $$;

-- 아이 폰: '부모님 폰과 연결됐어요' 알림에 답하기. 아니면 방금 연결된 폰만 끊음
create or replace function public.bb_kid_ok(p_code text, p_ck text, p_yes boolean) returns void
language plpgsql security definer set search_path = public as $$
declare d timestamptz;
begin
  if not bb_kid(p_code, p_ck) then raise exception 'denied'; end if;
  if p_yes then update bb_par set seen = true where code = p_code and not seen; return; end if;
  select min(agreed_at) into d from bb_par where code = p_code and not seen;
  delete from bb_par where code = p_code and not seen;
  delete from bb_inv where code = p_code;
  if not exists (select 1 from bb_par where code = p_code) then
    update bb_fam set agreed_at = null, agreed_doc = null, ask_at = now() where code = p_code and agreed_at >= d;
  end if;
  perform bb_wipe_alone(p_code);
end $$;

-- 아이 폰: 연결 끊고 서버 기록 모두 지우기
create or replace function public.bb_kid_delete(p_code text, p_ck text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from bb_fam where code = p_code) then return; end if;
  if not bb_kid(p_code, p_ck) then raise exception 'denied'; end if;
  delete from bb_fam where code = p_code;
end $$;

-- 예전에 비밀번호로 연결한 부모 폰: 동의만 받기
create or replace function public.bb_agree(p_code text, p_pkey text, p_doc text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  if p_doc !~ '^\d{4}-\d\d-\d\d$' then raise exception 'bad input'; end if;
  update bb_fam set agreed_at = now(), agreed_doc = p_doc where code = p_code;
  return jsonb_build_object('err', null);
end $$;

-- 아이 폰: 학습 요약 올리기. 동의 기록이 없으면 저장하지 않음
create or replace function public.bb_put(p_code text, p_ck text, p_v jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not bb_kid(p_code, p_ck) then raise exception 'denied'; end if;
  if not exists (select 1 from bb_fam where code = p_code and agreed_at is not null) then raise exception 'no consent'; end if;
  if octet_length(p_v::text) > 60000 then raise exception 'too big'; end if;
  insert into bb_kv(code, k, v, ts) values (p_code, 'sum', p_v, now())
  on conflict (code, k) do update set v = excluded.v, ts = now();
end $$;

create or replace function public.bb_praise_list(p_code text) returns jsonb
language sql security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by ts desc), '[]'::jsonb) from (
    select jsonb_build_object('id', substr(k, 8), 'v', v, 'ts', ts) as x, ts
    from bb_kv where code = p_code and k like 'praise:%' order by ts desc limit 20) t $$;

-- 칭찬·처리 내용·선물 동의도 보호자 동의 기록이 있어야 저장(법무 12/23). 나머지는 parent.sql·cmd.sql과 같음
create or replace function public.bb_praise(p_code text, p_pkey text, p_id text, p_text text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  if not exists (select 1 from bb_fam where code = p_code and agreed_at is not null) then return jsonb_build_object('err', 'agree'); end if;
  if length(p_id) > 20 or length(p_text) < 1 or length(p_text) > 120 then raise exception 'bad input'; end if;
  insert into bb_kv(code, k, v, ts) values (p_code, 'praise:' || p_id, jsonb_build_object('t', p_text), now())
  on conflict do nothing;
  delete from bb_kv where code = p_code and k like 'praise:%' and k not in
    (select k from bb_kv where code = p_code and k like 'praise:%' order by ts desc limit 20);
  return jsonb_build_object('err', null);
end $$;

create or replace function public.bb_cmd(p_code text, p_pkey text, p_id text, p_c jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  if not exists (select 1 from bb_fam where code = p_code and agreed_at is not null) then return jsonb_build_object('err', 'agree'); end if;
  if not exists (select 1 from bb_kv where code = p_code and k = 'plink' and v->>'c' = '2') then return jsonb_build_object('err', 'consent'); end if;
  if length(p_id) < 1 or length(p_id) > 24 or octet_length(p_c::text) > 600 or coalesce(p_c->>'t', '') not in ('gift', 'grade', 'news') then raise exception 'bad input'; end if;
  insert into bb_kv(code, k, v, ts) values (p_code, 'cmd:' || p_id, p_c, now()) on conflict do nothing;
  delete from bb_kv where code = p_code and k like 'cmd:%' and k not in
    (select k from bb_kv where code = p_code and k like 'cmd:%' order by ts desc limit 50);
  perform bb_plink_touch(p_code);
  return jsonb_build_object('err', null);
end $$;

create or replace function public.bb_consent(p_code text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  if not exists (select 1 from bb_fam where code = p_code and agreed_at is not null) then return jsonb_build_object('err', 'agree'); end if;
  insert into bb_kv(code, k, v, ts) values (p_code, 'plink', '{"c":2}'::jsonb, now())
  on conflict (code, k) do update set v = '{"c":2}'::jsonb, ts = now();
  return jsonb_build_object('err', null);
end $$;

-- 부모 폰: 기록 보기
create or replace function public.bb_parent_get(p_code text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text; g boolean;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  perform bb_cleanup();
  select agreed_at is not null into g from bb_fam where code = p_code;
  if not g then return jsonb_build_object('err', null, 'agreed', false); end if;
  perform bb_plink_touch(p_code);
  return jsonb_build_object('err', null, 'agreed', true,
    'consent', exists (select 1 from bb_kv where code = p_code and k = 'plink' and v->>'c' = '2'),
    'sum', (select jsonb_build_object('v', v, 'ts', ts) from bb_kv where code = p_code and k = 'sum'),
    'praises', bb_praise_list(p_code),
    'cmds', (select coalesce(jsonb_agg(jsonb_build_object('id', substr(k, 5), 'c', v, 'ts', ts) order by ts), '[]'::jsonb) from bb_kv where code = p_code and k like 'cmd:%'));
end $$;

-- 부모 폰: 이 폰에서 연결 해제. 남은 부모 폰이 없으면 서버의 아이 기록과 동의도 지움
create or replace function public.bb_unplink(p_code text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  delete from bb_par where code = p_code and pkey_hash = bb_hash(p_code, p_pkey);
  if not found then update bb_fam set pkey_hash = 'link' where code = p_code; end if;
  perform bb_wipe_alone(p_code);
  return jsonb_build_object('err', null);
end $$;

-- 아이 폰: 연결 상태와 받을 명령. fam=false면 서버에서 지워진 연결, wait=아이 폰에 아직 알리지 않은 새 부모 폰 수
-- 아이 폰 열쇠가 다르면 없는 연결로 답함(아이 폰은 새 코드로 다시 시작)
create or replace function public.bb_cmds(p_code text, p_ck text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not bb_kid(p_code, p_ck) then return jsonb_build_object('fam', false, 'cmds', '[]'::jsonb); end if;
  return (select jsonb_build_object(
    'fam', exists (select 1 from bb_fam where code = p_code),
    'send', exists (select 1 from bb_fam where code = p_code and agreed_at is not null),
    'wait', (select count(*) from bb_par where code = p_code and not seen),
    'linked', exists (select 1 from bb_kv where code = p_code and k = 'plink' and ts > now() - interval '30 days'),
    'consent', exists (select 1 from bb_kv where code = p_code and k = 'plink' and v->>'c' = '2' and ts > now() - interval '30 days'),
    'cmds', (select coalesce(jsonb_agg(jsonb_build_object('id', substr(k, 5), 'c', v) order by ts), '[]'::jsonb) from bb_kv where code = p_code and k like 'cmd:%')));
end $$;

create or replace function public.bb_cmd_done(p_code text, p_ck text, p_ids text[]) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not bb_kid(p_code, p_ck) then raise exception 'denied'; end if;
  delete from bb_kv where code = p_code and k = any (select 'cmd:' || x from unnest(p_ids) x);
end $$;

create or replace function public.bb_praises(p_code text, p_ck text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not bb_kid(p_code, p_ck) then return '[]'::jsonb; end if;
  return bb_praise_list(p_code);
end $$;

-- 예전 화면이 코드만으로 부르던 함수: 아이 폰 열쇠가 아직 없는 예전 집에서만 답함
create or replace function public.bb_open(p_code text) returns boolean
language sql security definer set search_path = public as $$ select exists (select 1 from bb_fam where code = p_code and ckey_hash is null) $$;
create or replace function public.bb_praises(p_code text) returns jsonb
language sql security definer set search_path = public as $$ select case when bb_open(p_code) then bb_praise_list(p_code) else '[]'::jsonb end $$;
create or replace function public.bb_cmds(p_code text) returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_build_object(
    'linked', bb_open(p_code) and exists (select 1 from bb_kv where code = p_code and k = 'plink' and ts > now() - interval '30 days'),
    'consent', bb_open(p_code) and exists (select 1 from bb_kv where code = p_code and k = 'plink' and v->>'c' = '2' and ts > now() - interval '30 days'),
    'cmds', (select coalesce(jsonb_agg(jsonb_build_object('id', substr(k, 5), 'c', v) order by ts), '[]'::jsonb) from bb_kv where bb_open(p_code) and code = p_code and k like 'cmd:%')) $$;
create or replace function public.bb_cmd_done(p_code text, p_ids text[]) returns void
language sql security definer set search_path = public as $$
  delete from bb_kv where bb_open(p_code) and code = p_code and k = any (select 'cmd:' || x from unnest(p_ids) x) $$;
create or replace function public.bb_put(p_code text, p_v jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from bb_fam where code = p_code and agreed_at is not null and ckey_hash is null) then raise exception 'no consent'; end if;
  if octet_length(p_v::text) > 60000 then raise exception 'too big'; end if;
  insert into bb_kv(code, k, v, ts) values (p_code, 'sum', p_v, now())
  on conflict (code, k) do update set v = excluded.v, ts = now();
end $$;
-- 집 전체를 지우는 예전 함수는 예전 비밀번호로만(링크로 연결한 부모 폰은 자기 연결만 끊음)
create or replace function public.bb_delete(p_code text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  delete from bb_fam where code = p_code and pkey_hash = bb_hash(p_code, p_pkey);
  return jsonb_build_object('err', case when found then null else 'denied' end);
end $$;

revoke all on function public.bb_auth(text, text), public.bb_cleanup(), public.bb_inv_find(text), public.bb_wipe_alone(text), public.bb_kid(text, text), public.bb_open(text), public.bb_praise_list(text) from public, anon, authenticated;
revoke all on function public.bb_invite(text, text), public.bb_invite_see(text), public.bb_invite_agree(text, text, text), public.bb_kid_ok(text, text, boolean), public.bb_kid_delete(text, text), public.bb_agree(text, text, text),
  public.bb_put(text, text, jsonb), public.bb_cmds(text, text), public.bb_cmd_done(text, text, text[]), public.bb_praises(text, text) from public;
grant execute on function public.bb_invite(text, text), public.bb_invite_see(text), public.bb_invite_agree(text, text, text), public.bb_kid_ok(text, text, boolean), public.bb_kid_delete(text, text), public.bb_agree(text, text, text),
  public.bb_put(text, text, jsonb), public.bb_cmds(text, text), public.bb_cmd_done(text, text, text[]), public.bb_praises(text, text) to anon, authenticated;
-- 예전 방식(비밀번호)으로 새로 연결하는 길은 닫음. 지워진 가족 코드를 다른 사람이 자기 비밀번호로 다시 만들어 기록을 받는 것도 막음
revoke all on function public.bb_create(text, text) from public, anon, authenticated;
