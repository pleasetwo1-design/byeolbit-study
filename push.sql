-- 별빛공부 주간 알림(부모 폰): 서버 설정 (Supabase에서 한 번만 실행)
-- 보호자가 부모 폰 화면에서 '매주 알림 받기'를 직접 켤 때만, 그 기기의 알림 주소(구독 정보)를 가족 코드에 묶어 저장해요.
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

-- 알림 켜기: 연결 코드와 보호자 비밀번호가 맞아야 해요. 한 가족에 기기 5대까지.
create or replace function public.bb_push_on(p_code text, p_pkey text, p_end text, p_p256 text, p_auth text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  if p_end !~ '^https://' or length(p_end) > 1000 or length(p_p256) > 200 or length(p_auth) > 100 then return jsonb_build_object('err', 'bad'); end if;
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

-- 발송용(서버 함수만): 지난 7일 안에 아이 기록이 올라온 가족의 알림 주소
create or replace function public.bb_push_targets() returns table(endpoint text, p256dh text, auth text)
language sql security definer set search_path = public as $$
  select p.endpoint, p.p256dh, p.auth from bb_push p
  where exists (select 1 from bb_kv k where k.code = p.code and k.k = 'sum' and k.ts > now() - interval '7 days')
$$;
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
  public.bb_push_targets(), public.bb_push_done(text, boolean), public.bb_push_secret(text) from public, anon, authenticated;
grant execute on function public.bb_push_on(text, text, text, text, text), public.bb_push_off(text) to anon, authenticated;
grant execute on function public.bb_push_targets(), public.bb_push_done(text, boolean), public.bb_push_secret(text) to service_role;

-- 비밀 값(이 파일에 넣지 않아요): vault에 bb_vapid_public, bb_vapid_private, bb_cron_key 를 저장
--   select vault.create_secret('<값>', 'bb_vapid_private');
-- 매주 일요일 20:00(한국 시각) 발송 = 11:00 UTC
--   create extension if not exists pg_cron; create extension if not exists pg_net;
--   select cron.schedule('bb-weekly-push', '0 11 * * 0', $$
--     select net.http_post(url := 'https://klelhueyneigfkmankcn.supabase.co/functions/v1/bb-weekly-push',
--       headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-key',
--         (select decrypted_secret from vault.decrypted_secrets where name = 'bb_cron_key')),
--       body := '{}'::jsonb) $$);
