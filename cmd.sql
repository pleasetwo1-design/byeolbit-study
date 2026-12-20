-- 12/21 부모 폰에서 보호자 일 처리(선물·학년·신문 도장). 부모 폰이 명령을 남기고, 아이 폰이 열릴 때 가져가 적용한 뒤 지움.
-- 연결 표시(plink): 부모 폰이 짧은 코드로 연결하거나 기록을 볼 때 남김. 30일 동안 부모 폰을 안 열면 아이 폰 보호자 화면이 다시 보임.
create or replace function public.bb_plink_touch(p_code text) returns void
language sql security definer set search_path = public as $$
  insert into bb_kv(code, k, v, ts) values (p_code, 'plink', '{}'::jsonb, now())
  on conflict (code, k) do update set ts = now() $$;
revoke all on function public.bb_plink_touch(text) from public, anon, authenticated;

-- 오래된 것 지우기: 30일 넘게 처리 안 된 선물 신청·신문 글(req)과 명령
create or replace function public.bb_cleanup() returns void
language sql security definer set search_path = public as $$
  update bb_kv set v = v - 'req' where k = 'sum' and ts < now() - interval '30 days' and v ? 'req';
  delete from bb_kv where k like 'cmd:%' and ts < now() - interval '30 days' $$;
revoke all on function public.bb_cleanup() from public, anon, authenticated;

-- 보호자 폰: 늘어난 항목(선물 신청·신문 글·처리 내용) 동의. 동의 전에는 아이 폰이 req를 올리지 않음
create or replace function public.bb_consent(p_code text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  insert into bb_kv(code, k, v, ts) values (p_code, 'plink', '{"c":2}'::jsonb, now())
  on conflict (code, k) do update set v = '{"c":2}'::jsonb, ts = now();
  return jsonb_build_object('err', null);
end $$;

-- 보호자 폰: 기록 보기 (연결 표시 갱신 추가)
create or replace function public.bb_parent_get(p_code text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text; r jsonb;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  perform bb_plink_touch(p_code);
  perform bb_cleanup();
  select jsonb_build_object('err', null,
    'consent', exists (select 1 from bb_kv where code = p_code and k = 'plink' and v->>'c' = '2'),
    'sum', (select jsonb_build_object('v', v, 'ts', ts) from bb_kv where code = p_code and k = 'sum'),
    'praises', bb_praises(p_code),
    'cmds', (select coalesce(jsonb_agg(jsonb_build_object('id', substr(k, 5), 'c', v, 'ts', ts) order by ts), '[]'::jsonb) from bb_kv where code = p_code and k like 'cmd:%')) into r;
  return r;
end $$;

-- 보호자 폰: 명령 남기기 (gift/grade/news만, 최근 50개)
create or replace function public.bb_cmd(p_code text, p_pkey text, p_id text, p_c jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  if not exists (select 1 from bb_kv where code = p_code and k = 'plink' and v->>'c' = '2') then return jsonb_build_object('err', 'consent'); end if;
  if length(p_id) < 1 or length(p_id) > 24 or octet_length(p_c::text) > 600 or coalesce(p_c->>'t', '') not in ('gift', 'grade', 'news') then raise exception 'bad input'; end if;
  insert into bb_kv(code, k, v, ts) values (p_code, 'cmd:' || p_id, p_c, now()) on conflict do nothing;
  delete from bb_kv where code = p_code and k like 'cmd:%' and k not in
    (select k from bb_kv where code = p_code and k like 'cmd:%' order by ts desc limit 50);
  perform bb_plink_touch(p_code);
  return jsonb_build_object('err', null);
end $$;

-- 보호자 폰: 이 폰에서 연결 해제 (연결 표시만 지움, 아이 기록은 그대로)
create or replace function public.bb_unplink(p_code text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  delete from bb_kv where code = p_code and (k = 'plink' or k like 'cmd:%');
  update bb_kv set v = v - 'req' where code = p_code and k = 'sum';
  return jsonb_build_object('err', null);
end $$;

-- 아이 폰: 연결 여부와 받을 명령 (가족 코드를 아는 아이 폰만)
create or replace function public.bb_cmds(p_code text) returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_build_object(
    'linked', exists (select 1 from bb_kv where code = p_code and k = 'plink' and ts > now() - interval '30 days'),
    'consent', exists (select 1 from bb_kv where code = p_code and k = 'plink' and v->>'c' = '2' and ts > now() - interval '30 days'),
    'cmds', (select coalesce(jsonb_agg(jsonb_build_object('id', substr(k, 5), 'c', v) order by ts), '[]'::jsonb) from bb_kv where code = p_code and k like 'cmd:%')) $$;

-- 아이 폰: 적용한 명령 지우기
create or replace function public.bb_cmd_done(p_code text, p_ids text[]) returns void
language sql security definer set search_path = public as $$
  delete from bb_kv where code = p_code and k = any (select 'cmd:' || x from unnest(p_ids) x) $$;

grant execute on function public.bb_parent_get(text, text), public.bb_cmd(text, text, text, jsonb), public.bb_unplink(text, text), public.bb_consent(text, text), public.bb_cmds(text), public.bb_cmd_done(text, text[]) to anon, authenticated;
