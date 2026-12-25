-- 별빛공부 '오늘 공부 끝' 알림(부모 폰): 서버 설정 (link.sql 다음에 한 번만 실행)
-- link.sql의 함수는 bb_cmds에 'push' 한 줄만 더해요. 연결이 끊기면 아래 트리거가 알림 주소를 지워요.
-- 보호자가 부모 폰 화면에서 '알림 받기'를 직접 켤 때만, 그 기기의 알림 주소(구독 정보)를 가족 코드에 묶어 저장해요.
-- 아이 정보는 새로 모으지 않고, 알림에는 고정 문구만 들어가요. 끄거나 연결을 끊으면 바로 지워져요.
create table if not exists public.bb_push (
  endpoint text primary key,
  code text not null references public.bb_fam(code) on delete cascade,
  pkey_hash text not null, -- 어느 부모 폰인지(그 폰의 연결이 끊기면 함께 지움)
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists bb_push_code_idx on public.bb_push(code);
alter table public.bb_push enable row level security;
revoke all on public.bb_push from public, anon, authenticated;

-- 정리: 30일 넘게 부모 화면을 안 연 집의 알림 주소, 알림 받는 폰이 없는 집의 보낸 날짜
create or replace function public.bb_push_tidy() returns void
language sql security definer set search_path = public as $$
  delete from bb_push p where not exists (select 1 from bb_kv k where k.code = p.code and k.k = 'plink' and k.ts > now() - interval '30 days');
  delete from bb_kv d where d.k = 'done' and not exists (select 1 from bb_push p where p.code = d.code) $$;

-- 알림 켜기: 동의하고 연결된 부모 폰만. 한 집에 기기 5대까지.
create or replace function public.bb_push_on(p_code text, p_pkey text, p_end text, p_p256 text, p_auth text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text; n int;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  if not exists (select 1 from bb_fam where code = p_code and agreed_at is not null) then return jsonb_build_object('err', 'agree'); end if;
  -- 브라우저 회사의 알림 서버 주소만 받음
  if coalesce(p_end, '') !~ '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)/' or length(p_end) > 1000 or coalesce(length(p_p256), 999) > 200 or coalesce(length(p_auth), 999) > 100 then return jsonb_build_object('err', 'bad'); end if;
  perform bb_plink_touch(p_code);
  perform bb_push_tidy();
  -- 이미 있는 주소는 그 기기만 아는 값(p256dh, auth)이 같을 때만 이 집으로 옮김. 주소만 아는 남이 자기 집에 붙이지 못하게
  insert into bb_push(endpoint, code, pkey_hash, p256dh, auth) values (p_end, p_code, bb_hash(p_code, p_pkey), p_p256, p_auth)
    on conflict (endpoint) do update set code = excluded.code, pkey_hash = excluded.pkey_hash, created_at = now()
      where bb_push.p256dh = excluded.p256dh and bb_push.auth = excluded.auth;
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('err', 'bad'); end if;
  delete from bb_push where code = p_code and endpoint not in (select endpoint from bb_push where code = p_code order by created_at desc limit 5);
  return jsonb_build_object('err', null);
end $$;

-- 알림 끄기: 알림 주소와 그 기기만 아는 값(auth)이 모두 맞아야 지워요.
create or replace function public.bb_push_off(p_end text, p_auth text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  delete from bb_push where endpoint = p_end and auth = p_auth;
  return jsonb_build_object('err', null);
end $$;

-- 부모 폰 연결이 끊기면(부모 폰에서 해제, 아이 폰에서 끊기) 그 폰의 알림 주소도 바로 지움. 집이 지워지면 외래 키로 함께 지워짐
create or replace function public.bb_push_cut() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from bb_push where code = old.code and pkey_hash = old.pkey_hash;
  delete from bb_kv d where d.code = old.code and d.k = 'done' and not exists (select 1 from bb_push p where p.code = d.code);
  return null;
end $$;
drop trigger if exists bb_push_cut_par on public.bb_par;
create trigger bb_push_cut_par after delete on public.bb_par for each row execute function public.bb_push_cut();
-- 예전 비밀번호로 연결한 부모 폰은 bb_fam의 비밀번호 해시가 바뀔 때 끊긴 것
drop trigger if exists bb_push_cut_fam on public.bb_fam;
create trigger bb_push_cut_fam after update of pkey_hash on public.bb_fam for each row when (old.pkey_hash is distinct from new.pkey_hash) execute function public.bb_push_cut();

-- 아이 폰: link.sql의 bb_cmds에 '알림을 켠 부모 폰이 있는지'만 더함. 없는 집에서는 아이 폰이 공부 끝 신호를 보내지 않음(법무 12/24)
create or replace function public.bb_cmds(p_code text, p_ck text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not bb_kid(p_code, p_ck) then return jsonb_build_object('fam', false, 'cmds', '[]'::jsonb); end if;
  return (select jsonb_build_object(
    'fam', exists (select 1 from bb_fam where code = p_code),
    'send', exists (select 1 from bb_fam where code = p_code and agreed_at is not null),
    'wait', (select count(*) from bb_par where code = p_code and not seen),
    'push', exists (select 1 from bb_push where code = p_code),
    'linked', exists (select 1 from bb_kv where code = p_code and k = 'plink' and ts > now() - interval '30 days'),
    'consent', exists (select 1 from bb_kv where code = p_code and k = 'plink' and v->>'c' = '2' and ts > now() - interval '30 days'),
    'cmds', (select coalesce(jsonb_agg(jsonb_build_object('id', substr(k, 5), 'c', v) order by ts), '[]'::jsonb) from bb_kv where code = p_code and k like 'cmd:%')));
end $$;

-- 발송용(서버 함수만): 아이 폰 열쇠가 맞고 오늘(한국 시각) 처음이면 표시를 남기고 그 집의 알림 주소를 돌려줌. 아침 7시~밤 9시에만, 하루 한 번
create or replace function public.bb_done_claim(p_code text, p_ck text) returns table(endpoint text, p256dh text, auth text)
language plpgsql security definer set search_path = public as $$
declare t timestamp := now() at time zone 'Asia/Seoul'; d text := to_char(t, 'YYYY-MM-DD'); n int;
begin
  if not bb_kid(p_code, p_ck) then return; end if;
  if extract(hour from t) < 7 or extract(hour from t) >= 21 then return; end if;
  perform bb_push_tidy();
  if not exists (select 1 from bb_push p where p.code = p_code) then return; end if;
  insert into bb_kv(code, k, v, ts) values (p_code, 'done', jsonb_build_object('d', d), now())
    on conflict (code, k) do update set v = excluded.v, ts = now() where bb_kv.v->>'d' is distinct from d;
  get diagnostics n = row_count;
  if n = 0 then return; end if;
  return query select p.endpoint, p.p256dh, p.auth from bb_push p where p.code = p_code;
end $$;
create or replace function public.bb_push_done(p_end text, p_gone boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_gone then delete from bb_push where endpoint = p_end; else update bb_push set sent_at = now() where endpoint = p_end; end if;
end $$;
create or replace function public.bb_push_secret(p_name text) returns text
language sql security definer set search_path = public, vault as $$
  select decrypted_secret from vault.decrypted_secrets where name = p_name and name like 'bb_%'
$$;

revoke all on function public.bb_push_on(text, text, text, text, text), public.bb_push_off(text, text),
  public.bb_done_claim(text, text), public.bb_push_done(text, boolean), public.bb_push_secret(text), public.bb_push_tidy(), public.bb_push_cut() from public, anon, authenticated;
grant execute on function public.bb_push_on(text, text, text, text, text), public.bb_push_off(text, text) to anon, authenticated;
grant execute on function public.bb_done_claim(text, text), public.bb_push_done(text, boolean), public.bb_push_secret(text) to service_role;

-- 비밀 값(이 파일에 넣지 않아요): vault에 bb_vapid_public, bb_vapid_private 를 저장. 예약 발송(pg_cron)은 쓰지 않아요.
-- 매일 정리(위 내용을 확인한 뒤 마지막에 따로 켬): select cron.schedule('bb-push-tidy', '25 19 * * *', 'select public.bb_push_tidy()');
-- 되돌리기: donePush를 false로 하고, 매일 정리를 켰으면 select cron.unschedule('bb-push-tidy'); link.sql의 bb_cmds(text, text)를 다시 실행한 뒤 drop table public.bb_push cascade; drop trigger bb_push_cut_par on public.bb_par; drop trigger bb_push_cut_fam on public.bb_fam; drop function public.bb_push_cut(), public.bb_push_tidy(), public.bb_push_on(text,text,text,text,text), public.bb_push_off(text, text), public.bb_done_claim(text,text), public.bb_push_done(text,boolean), public.bb_push_secret(text); delete from public.bb_kv where k = 'done';
