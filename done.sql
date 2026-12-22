-- 별빛공부 '오늘 공부 끝' 알림(부모 폰): 서버 설정 (Supabase에서 한 번만 실행)
-- 보호자가 부모 폰 화면에서 '알림 받기'를 직접 켤 때만, 그 기기의 알림 주소(구독 정보)를 가족 코드에 묶어 저장해요.
-- 아이 정보는 새로 모으지 않고, 알림에는 고정 문구만 들어가요. 끄거나 연결을 끊으면 바로 지워져요.
create table if not exists public.bb_push (
  endpoint text primary key,
  code text not null references public.bb_fam(code) on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists bb_push_code_idx on public.bb_push(code);
alter table public.bb_push enable row level security;
revoke all on public.bb_push from anon, authenticated;

-- 12/18에 보류한 주간 알림(브랜치 weekly-push)과 같은 알림 주소 표를 써요. 주간 알림은 넣지 않아요.
-- 알림 켜기: 연결 코드와 보호자 비밀번호가 맞아야 해요. 한 가족에 기기 5대까지.
create or replace function public.bb_push_on(p_code text, p_pkey text, p_end text, p_p256 text, p_auth text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  if p_end !~ '^https://' or length(p_end) > 1000 or length(p_p256) > 200 or length(p_auth) > 100 then return jsonb_build_object('err', 'bad'); end if;
  perform bb_plink_touch(p_code);
  insert into bb_push(endpoint, code, p256dh, auth) values (p_end, p_code, p_p256, p_auth)
    on conflict (endpoint) do update set code = excluded.code, p256dh = excluded.p256dh, auth = excluded.auth;
  delete from bb_push where code = p_code and endpoint not in (select endpoint from bb_push where code = p_code order by created_at desc limit 5);
  return jsonb_build_object('err', null);
end $$;

-- 알림 끄기: 그 기기의 알림 주소를 아는 쪽(그 기기)만 지울 수 있어요.
create or replace function public.bb_push_off(p_end text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  delete from bb_push where endpoint = p_end;
  return jsonb_build_object('err', null);
end $$;

-- 정리: cmd.sql의 bb_cleanup에 한 줄 추가(30일 넘게 부모 화면을 안 연 가족의 알림 주소와 보낸 날짜 지우기)
create or replace function public.bb_cleanup() returns void
language sql security definer set search_path = public as $$
  update bb_kv set v = v - 'req' where k = 'sum' and ts < now() - interval '30 days' and v ? 'req';
  delete from bb_kv where k like 'cmd:%' and ts < now() - interval '30 days';
  delete from bb_kv d where d.k = 'done' and not exists (select 1 from bb_kv k where k.code = d.code and k.k = 'plink' and k.ts > now() - interval '30 days');
  delete from bb_push p where not exists (select 1 from bb_kv k where k.code = p.code and k.k = 'plink' and k.ts > now() - interval '30 days') $$;

-- 부모 폰에서 연결 끊기: cmd.sql의 bb_unplink에 한 줄 추가(그 가족의 알림 주소와 보낸 날짜도 바로 지우기)
create or replace function public.bb_unplink(p_code text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  delete from bb_kv where code = p_code and (k in ('plink', 'done') or k like 'cmd:%');
  update bb_kv set v = v - 'req' where code = p_code and k = 'sum';
  delete from bb_push where code = p_code;
  return jsonb_build_object('err', null);
end $$;

-- 발송용(서버 함수만): 오늘(한국 시각) 처음이면 표시를 남기고 그 가족의 알림 주소를 돌려줌. 아침 7시~밤 9시에만, 하루 한 번
create or replace function public.bb_done_claim(p_code text) returns table(endpoint text, p256dh text, auth text)
language plpgsql security definer set search_path = public as $$
declare t timestamp := now() at time zone 'Asia/Seoul'; d text := to_char(t, 'YYYY-MM-DD'); n int;
begin
  if extract(hour from t) < 7 or extract(hour from t) >= 21 then return; end if;
  perform bb_cleanup();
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

revoke all on function public.bb_push_on(text, text, text, text, text), public.bb_push_off(text),
  public.bb_done_claim(text), public.bb_push_done(text, boolean), public.bb_push_secret(text) from public, anon, authenticated;
grant execute on function public.bb_push_on(text, text, text, text, text), public.bb_push_off(text) to anon, authenticated;
grant execute on function public.bb_done_claim(text), public.bb_push_done(text, boolean), public.bb_push_secret(text) to service_role;

-- 비밀 값(이 파일에 넣지 않아요): vault에 bb_vapid_public, bb_vapid_private 를 저장. 예약 발송(pg_cron)은 쓰지 않아요.
-- 되돌리기: cmd.sql의 bb_cleanup과 bb_unplink를 다시 실행한 뒤 drop table public.bb_push cascade; drop function public.bb_push_on(text,text,text,text,text), public.bb_push_off(text), public.bb_done_claim(text), public.bb_push_done(text,boolean), public.bb_push_secret(text); delete from public.bb_kv where k = 'done';
