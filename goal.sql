-- 부모 폰 명령 종류에 'goal'(이번 주 약속)과 'coin'(깜짝 선물 코인)을 더함. link.sql 다음에 실행하고, 그 뒤에 config.js의 parentCoin(코인 선물)이나 parentGift(약속)를 켠 웹을 배포.
-- 종류 두 개를 더한 것 말고는 link.sql의 bb_cmd와 같음. 표와 자료는 바꾸지 않음.
-- 되돌리기: parentCoin과 parentGift를 모두 false로 배포한 뒤 link.sql의 bb_cmd만 다시 실행
create or replace function public.bb_cmd(p_code text, p_pkey text, p_id text, p_c jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  if not exists (select 1 from bb_fam where code = p_code and agreed_at is not null) then return jsonb_build_object('err', 'agree'); end if;
  if not exists (select 1 from bb_kv where code = p_code and k = 'plink' and v->>'c' = '2') then return jsonb_build_object('err', 'consent'); end if;
  if length(p_id) < 1 or length(p_id) > 24 or octet_length(p_c::text) > 600 or coalesce(p_c->>'t', '') not in ('gift', 'grade', 'news', 'goal', 'coin') then raise exception 'bad input'; end if;
  insert into bb_kv(code, k, v, ts) values (p_code, 'cmd:' || p_id, p_c, now()) on conflict do nothing;
  delete from bb_kv where code = p_code and k like 'cmd:%' and k not in
    (select k from bb_kv where code = p_code and k like 'cmd:%' order by ts desc limit 50);
  perform bb_plink_touch(p_code);
  return jsonb_build_object('err', null);
end $$;
