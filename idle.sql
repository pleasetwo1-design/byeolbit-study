-- 오래 안 쓴 연결 지우기(법무 권고, 사장님 승인 뒤에만). link.sql 다음에 실행.
-- 1) 아이 폰이 마지막으로 보낸 때와 부모 폰이 마지막으로 연 때 가운데 늦은 쪽부터 180일이면 그 집의 서버 기록을 모두 지움(아이 폰 안의 기록은 그대로)
-- 2) 선물 신청과 신문 글의 30일을 마지막 전송일이 아니라 하나하나의 날짜로 셈
-- 지운 자료는 되돌릴 수 없으므로, 실행하기 직전에 맨 아래 '먼저 세기'로 지워질 집 수를 볼 것
create or replace function public.bb_last_use(p_code text) returns timestamptz
language sql stable security definer set search_path = public as $$
  select greatest(f.created_at, f.agreed_at, (select max(ts) from bb_kv where code = f.code and k in ('sum', 'plink')))
  from bb_fam f where f.code = p_code $$;

-- 30일이 지난 항목을 뺀 목록. 날짜가 없거나 모양이 다르면 남겨 두고 전송일 기준 30일에 함께 지움
create or replace function public.bb_req_fresh(p_a jsonb) returns jsonb
language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(x order by n), '[]'::jsonb)
  from jsonb_array_elements(case when jsonb_typeof(p_a) = 'array' then p_a else '[]'::jsonb end) with ordinality t(x, n)
  where coalesce(x->>'date', '') !~ '^\d{4}-\d\d-\d\d$'
     or x->>'date' >= to_char((now() at time zone 'Asia/Seoul') - interval '30 days', 'YYYY-MM-DD') $$;

create or replace function public.bb_cleanup() returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from bb_fam f where bb_last_use(f.code) < now() - interval '180 days';
  update bb_kv set v = v - 'req' where k = 'sum' and ts < now() - interval '30 days' and v ? 'req';
  update bb_kv set v = jsonb_set(jsonb_set(v, '{req,gifts}', bb_req_fresh(v#>'{req,gifts}')), '{req,news}', bb_req_fresh(v#>'{req,news}'))
    where k = 'sum' and jsonb_typeof(v->'req') = 'object'
      and (bb_req_fresh(v#>'{req,gifts}') <> coalesce(v#>'{req,gifts}', '[]'::jsonb) or bb_req_fresh(v#>'{req,news}') <> coalesce(v#>'{req,news}', '[]'::jsonb));
  delete from bb_kv where k like 'cmd:%' and ts < now() - interval '30 days';
  delete from bb_inv where exp < now();
  -- 7일 안에 동의하지 않은 연결은 지움(예전에 이미 연결해 기록이 있는 집은 남김)
  delete from bb_fam f where f.agreed_at is null and f.ask_at < now() - interval '7 days'
    and not exists (select 1 from bb_kv k where k.code = f.code and k.k = 'sum');
end $$;

-- 부모 폰: 기록 보기. link.sql과 같고, 정리에서 막 지워진 연결이면 끊긴 연결로 답함
create or replace function public.bb_parent_get(p_code text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text; g boolean;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  perform bb_cleanup();
  select agreed_at is not null into g from bb_fam where code = p_code;
  if not found then return jsonb_build_object('err', 'denied'); end if;  -- 방금 정리에서 지워진 연결
  if not g then return jsonb_build_object('err', null, 'agreed', false); end if;
  perform bb_plink_touch(p_code);
  return jsonb_build_object('err', null, 'agreed', true,
    'consent', exists (select 1 from bb_kv where code = p_code and k = 'plink' and v->>'c' = '2'),
    'sum', (select jsonb_build_object('v', v, 'ts', ts) from bb_kv where code = p_code and k = 'sum'),
    'praises', bb_praise_list(p_code),
    'cmds', (select coalesce(jsonb_agg(jsonb_build_object('id', substr(k, 5), 'c', v, 'ts', ts) order by ts), '[]'::jsonb) from bb_kv where code = p_code and k like 'cmd:%'));
end $$;

revoke all on function public.bb_last_use(text), public.bb_req_fresh(jsonb), public.bb_cleanup() from public, anon, authenticated;

-- 먼저 세기(읽기만, 위 함수를 만들기 전에도 됨):
-- select count(*) as homes, count(*) filter (where greatest(f.created_at, f.agreed_at, (select max(ts) from bb_kv where code = f.code and k in ('sum', 'plink'))) < now() - interval '180 days') as old from bb_fam f;
-- 매일 정리(위 함수를 손으로 한 번 돌려 확인한 뒤 마지막에 따로 켬, 새벽 4시 20분): select cron.schedule('bb-cleanup', '20 19 * * *', 'select public.bb_cleanup()');
-- 되돌리기: 매일 정리를 켰으면 먼저 select cron.unschedule('bb-cleanup'); link.sql의 bb_cleanup과 bb_parent_get을 다시 실행한 뒤 drop function public.bb_last_use(text), public.bb_req_fresh(jsonb); (이미 지운 기록은 돌아오지 않음)
