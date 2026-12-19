-- 별빛공부 방문 수 집계 (12/19, 사장님 지시: 플레이 정식 출시 대비 자체 집계)
-- 저장하는 것: 날짜(일 단위), 화면 이름, 들어온 곳(사이트 이름만), utm 값, 횟수. 
-- 저장하지 않는 것: IP, 기기 번호, 시각, 별명, 학습 기록 등 사람을 알아볼 수 있는 값 일체.
create table if not exists public.bb_visit_day (
  day   date not null default (now() at time zone 'Asia/Seoul')::date,
  page  text not null,
  src   text not null,
  utm   text not null,
  n     integer not null default 0,
  primary key (day, page, src, utm)
);
alter table public.bb_visit_day enable row level security;
-- 정책 없음 = 공개 키(anon)로는 읽기·쓰기 불가. 아래 함수로만 +1.
revoke all on public.bb_visit_day from anon, authenticated;

create or replace function public.bb_visit(p_page text, p_src text, p_utm text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  pg text := lower(coalesce(p_page, ''));
  s  text := lower(coalesce(p_src, ''));
  u  text := lower(coalesce(p_utm, ''));
begin
  if pg !~ '^[a-z0-9_]{1,20}$' then return; end if;
  if s !~ '^[a-z0-9.\-]{1,60}$' then s := 'other'; end if;
  if u = '' then u := '-'; end if;
  if u !~ '^[a-z0-9_\-/]{1,61}$' then u := 'other'; end if;
  insert into public.bb_visit_day as v (day, page, src, utm, n)
  values ((now() at time zone 'Asia/Seoul')::date, pg, s, u, 1)
  on conflict (day, page, src, utm) do update set n = v.n + 1;
end;
$$;
revoke all on function public.bb_visit(text, text, text) from public;
grant execute on function public.bb_visit(text, text, text) to anon;

-- 보는 법(운영자, SQL 편집기): select day, page, src, utm, n from bb_visit_day order by day desc, n desc;
