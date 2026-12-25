-- ลูกค้าประจำ และบัตรกำนัล (รันต่อจาก history.sql)
create table public.vouchers (
  id bigint generated always as identity primary key,
  code text not null unique default 'GIFT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
  customer_id bigint not null references public.customers(id) on delete cascade,
  amount_lak numeric not null check (amount_lak > 0),
  note text not null default '',
  expires date not null,
  used_order_id bigint references public.orders(id),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
-- เข้าถึงผ่านฟังก์ชันเท่านั้น
alter table public.vouchers enable row level security;
revoke all on public.vouchers from anon, authenticated;

create function private.vouchers_json(c bigint, only_usable boolean) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(z order by z.id desc), '[]'::jsonb) from (
    select v.id, v.code, v.amount_lak, v.note, v.expires, v.active, o.no as used_no
    from public.vouchers v left join public.orders o on o.id = v.used_order_id
    where v.customer_id = c and (not only_usable or (v.active and v.used_order_id is null and v.expires >= (now() at time zone 'Asia/Vientiane')::date))) z
$$;
revoke all on function private.vouchers_json(bigint, boolean) from public;

-- รายชื่อลูกค้า: รวมคนที่มีบัญชี และคนที่สั่งผ่านเพจ/เว็บโดยไม่มีบัญชี (จับคู่ด้วยเบอร์โทร)
create function public.customer_list() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.need('owner','sales');
  return (
    with o as (
      select x.phone, count(*) n, coalesce(sum(x.total_lak) filter (where x.pay_status = 'paid'), 0) spent, max(x.created_at) last_at,
        (array_agg(x.customer_name order by x.id desc))[1] name, (array_agg(x.address order by x.id desc))[1] address,
        sum((select coalesce(sum(i.qty), 0) from public.order_items i where i.order_id = x.id)) pieces
      from public.orders x where x.status <> 'cancelled' and length(x.phone) >= 8 group by x.phone
    )
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', c.id, 'phone', coalesce(c.phone, o.phone), 'name', coalesce(c.name, o.name), 'address', coalesce(nullif(c.address, ''), o.address, ''),
      'orders', coalesce(o.n, 0), 'pieces', coalesce(o.pieces, 0), 'spent', coalesce(o.spent, 0), 'last_at', o.last_at,
      'vouchers', case when c.id is null then '[]'::jsonb else private.vouchers_json(c.id, false) end)
      order by coalesce(o.spent, 0) desc, coalesce(o.n, 0) desc), '[]'::jsonb)
    from public.customers c full join o on o.phone = c.phone);
end $$;

create function public.give_voucher(p_customer bigint, p_amount numeric, p_days int, p_note text) returns text language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  perform private.need('owner');
  if coalesce(p_amount, 0) <= 0 or p_amount > 100000000 or coalesce(p_days, 0) not between 1 and 730 then raise exception 'bad_input'; end if;
  insert into public.vouchers(customer_id, amount_lak, expires, note)
    values (p_customer, round(p_amount), (now() at time zone 'Asia/Vientiane')::date + p_days, left(coalesce(p_note, ''), 120)) returning code into c;
  return c;
end $$;

create function public.cancel_voucher(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner');
  update public.vouchers set active = false where id = p_id and used_order_id is null;
end $$;

create function public.my_vouchers(p_token text) returns jsonb language sql stable security definer set search_path = '' as $$
  select private.vouchers_json(private.customer_of(p_token), true)
$$;

-- สั่งซื้อพร้อมใช้บัตร: สร้างออเดอร์ตามปกติแล้วหักส่วนลดจากค่าสินค้าในรายการเดียวกัน
create function public.place_order_voucher(p jsonb, p_voucher bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v public.vouchers; o public.orders; res jsonb; d numeric; cid bigint := private.customer_of(p->>'token');
begin
  select * into v from public.vouchers where id = p_voucher and customer_id = cid for update;
  if not found or not v.active or v.used_order_id is not null or v.expires < (now() at time zone 'Asia/Vientiane')::date then raise exception 'bad_voucher'; end if;
  res := public.place_order(p);
  select * into o from public.orders where no = res->>'no';
  d := least(v.amount_lak, o.subtotal_lak);
  update public.orders set discount_lak = discount_lak + d, total_lak = total_lak - d,
    total_cur = round((total_lak - d) / rate, case currency when 'USD' then 2 else 0 end)
    where id = o.id returning * into o;
  update public.vouchers set used_order_id = o.id where id = v.id;
  return res || jsonb_build_object('total_lak', o.total_lak, 'total_cur', o.total_cur);
end $$;

-- ยกเลิกออเดอร์แล้วคืนบัตรให้ลูกค้า
create function private.release_voucher() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.vouchers set used_order_id = null where used_order_id = new.id;
  return new;
end $$;
revoke all on function private.release_voucher() from public;
create trigger orders_release_voucher after update of status on public.orders for each row when (new.status = 'cancelled') execute function private.release_voucher();

revoke all on function public.customer_list(), public.give_voucher(bigint,numeric,int,text), public.cancel_voucher(bigint),
  public.my_vouchers(text), public.place_order_voucher(jsonb,bigint) from public, anon, authenticated;
grant execute on function public.my_vouchers(text), public.place_order_voucher(jsonb,bigint) to anon, authenticated;
grant execute on function public.customer_list(), public.give_voucher(bigint,numeric,int,text), public.cancel_voucher(bigint) to authenticated;
