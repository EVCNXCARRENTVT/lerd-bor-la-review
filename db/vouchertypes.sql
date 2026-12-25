-- แบบบัตรกำนัลที่เจ้าของ/แอดมินสร้างเอง รวมของขวัญ (มูลค่า 0) (รันต่อจาก codreq.sql)
create table public.voucher_types (
  id bigint generated always as identity primary key,
  title text not null, amount_lak numeric not null default 0 check (amount_lak >= 0),
  days int not null default 30 check (days between 1 and 730),
  active boolean not null default true, created_at timestamptz not null default now()
);
alter table public.voucher_types enable row level security;
revoke all on public.voucher_types from anon, authenticated;
alter table public.vouchers drop constraint vouchers_amount_lak_check;
alter table public.vouchers add constraint vouchers_amount_lak_check check (amount_lak >= 0);

create function public.voucher_types() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.need('owner','sales');
  return (select coalesce(jsonb_agg(z order by z.id), '[]'::jsonb) from (select id, title, amount_lak, days from public.voucher_types where active) z);
end $$;
create function public.add_voucher_type(p_title text, p_amount numeric, p_days int) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner','sales');
  if length(trim(coalesce(p_title,''))) < 2 or coalesce(p_amount,-1) < 0 or p_amount > 100000000 or coalesce(p_days,0) not between 1 and 730 then raise exception 'bad_input'; end if;
  insert into public.voucher_types(title, amount_lak, days) values (left(trim(p_title),120), round(p_amount), p_days);
end $$;
create function public.remove_voucher_type(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner','sales');
  update public.voucher_types set active = false where id = p_id;
end $$;

create or replace function public.give_voucher(p_customer bigint, p_amount numeric, p_days int, p_note text) returns text language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  perform private.need('owner','sales');
  if coalesce(p_amount,-1) < 0 or p_amount > 100000000 or coalesce(p_days,0) not between 1 and 730
     or (p_amount = 0 and length(trim(coalesce(p_note,''))) < 2) then raise exception 'bad_input'; end if;
  insert into public.vouchers(customer_id, amount_lak, expires, note)
    values (p_customer, round(p_amount), (now() at time zone 'Asia/Vientiane')::date + p_days, left(trim(coalesce(p_note,'')),120)) returning code into c;
  return c;
end $$;
create or replace function public.cancel_voucher(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner','sales');
  update public.vouchers set active = false where id = p_id and used_order_id is null;
end $$;

create or replace function public.place_order_voucher(p jsonb, p_voucher bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v public.vouchers; o public.orders; res jsonb; d numeric; cid bigint := private.customer_of(p->>'token');
begin
  select * into v from public.vouchers where id = p_voucher and customer_id = cid for update;
  if not found or not v.active or v.used_order_id is not null or v.expires < (now() at time zone 'Asia/Vientiane')::date then raise exception 'bad_voucher'; end if;
  res := public.place_order(p);
  select * into o from public.orders where no = res->>'no';
  d := least(v.amount_lak, o.subtotal_lak);
  update public.orders set discount_lak = discount_lak + d, total_lak = total_lak - d,
    total_cur = round((total_lak - d) / rate, case currency when 'USD' then 2 else 0 end),
    note = case when v.amount_lak = 0 then trim(note || ' [ของขวัญ: ' || v.note || ' · ' || v.code || ']') else note end
    where id = o.id returning * into o;
  update public.vouchers set used_order_id = o.id where id = v.id;
  return res || jsonb_build_object('total_lak', o.total_lak, 'total_cur', o.total_cur);
end $$;

revoke all on function public.voucher_types(), public.add_voucher_type(text,numeric,int), public.remove_voucher_type(bigint) from public, anon, authenticated;
grant execute on function public.voucher_types(), public.add_voucher_type(text,numeric,int), public.remove_voucher_type(bigint) to authenticated;
