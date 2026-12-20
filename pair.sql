-- 별빛공부 짧은 연결 코드(12/20 사장님: 영어+숫자 4자리, 부모 비밀번호 4자리)
-- 가족 코드(12자)는 그대로 두고, 10분만 쓰는 4자리 '짝 코드'로 부모 폰이 가족 코드를 받아 감.
create table if not exists public.bb_pair (
  pcode text primary key,
  code text not null references public.bb_fam(code) on delete cascade,
  exp timestamptz not null
);
alter table public.bb_pair enable row level security;
revoke all on public.bb_pair from anon, authenticated;

-- 부모 비밀번호 4자리부터 허용
create or replace function public.bb_create(p_code text, p_pkey text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if length(p_code) <> 12 or length(p_pkey) < 4 or length(p_pkey) > 60 then raise exception 'bad input'; end if;
  insert into bb_fam(code, pkey_hash) values (p_code, bb_hash(p_code, p_pkey)) on conflict do nothing;
  return found;
end $$;

-- 아이 폰: 짝 코드 만들기(보호자 비밀번호 확인 뒤, 10분 유효)
create or replace function public.bb_pair_make(p_code text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text; al text := 'abcdefghjkmnpqrstuvwxyz23456789'; pc text; i int; n int := 0;
begin
  a := bb_auth(p_code, p_pkey);
  if a <> 'ok' then return jsonb_build_object('err', a); end if;
  delete from bb_pair where exp < now() or code = p_code;
  loop
    pc := '';
    for i in 1..4 loop pc := pc || substr(al, 1 + floor(random() * length(al))::int, 1); end loop;
    begin
      insert into bb_pair(pcode, code, exp) values (pc, p_code, now() + interval '10 minutes');
      exit;
    exception when unique_violation then n := n + 1; if n > 20 then raise exception 'busy'; end if;
    end;
  end loop;
  return jsonb_build_object('err', null, 'pcode', pc);
end $$;

-- 부모 폰: 짝 코드 + 비밀번호 → 가족 코드. 짝 코드마다 5번, 전체 10분에 200번 넘게 틀리면 잠금
create or replace function public.bb_pair_use(p_pcode text, p_pkey text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c text; a text;
begin
  if (select count(*) from bb_try where code = 'pair:' || p_pcode and ts > now() - interval '10 minutes') >= 5
     or (select count(*) from bb_try where code like 'pair:%' and ts > now() - interval '10 minutes') >= 200 then
    return jsonb_build_object('err', 'locked');
  end if;
  select code into c from bb_pair where pcode = lower(p_pcode) and exp > now();
  if c is null then
    insert into bb_try(code) values ('pair:' || p_pcode);
    return jsonb_build_object('err', 'denied');
  end if;
  a := bb_auth(c, p_pkey);
  if a <> 'ok' then insert into bb_try(code) values ('pair:' || p_pcode); return jsonb_build_object('err', a); end if;
  delete from bb_pair where pcode = lower(p_pcode);
  return jsonb_build_object('err', null, 'code', c);
end $$;

revoke all on function public.bb_pair_make(text, text), public.bb_pair_use(text, text) from public;
grant execute on function public.bb_pair_make(text, text), public.bb_pair_use(text, text) to anon, authenticated;
