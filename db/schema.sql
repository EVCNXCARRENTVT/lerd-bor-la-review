-- LERD BOR LA Review : โครงสร้างฐานข้อมูล (Supabase / PostgreSQL)
-- ราคาและต้นทุนทั้งหมดเก็บเป็นกีบ (LAK) ส่วนบาทและดอลลาร์คำนวณจากเรต ณ เวลาที่สั่ง
create schema if not exists private;

create table public.settings (
  id int primary key default 1 check (id = 1),
  thb_lak numeric not null check (thb_lak > 0),
  usd_lak numeric not null check (usd_lak > 0),
  shipping_lak numeric not null default 0 check (shipping_lak >= 0),
  free_ship_lak numeric not null default 0 check (free_ship_lak >= 0), -- 0 = ไม่มีส่งฟรี
  low_stock int not null default 3 check (low_stock >= 0),
  phone text not null default '', whatsapp text not null default '',
  facebook text not null default '', address text not null default '',
  bank_info text not null default '',
  updated_at timestamptz not null default now()
);

create table public.staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null, name text not null default '',
  role text not null default 'pending'
    check (role in ('pending','owner','sales','stock','accountant','driver')),
  created_at timestamptz not null default now()
);

create table public.products (
  id bigint generated always as identity primary key,
  code text not null unique, name text not null, name_lo text not null default '',
  category text not null default 'heels', description text not null default '',
  price_lak numeric not null check (price_lak >= 0), -- 0 = ยังไม่ตั้งราคา (สั่งซื้อไม่ได้)
  old_price_lak numeric check (old_price_lak is null or old_price_lak > price_lak),
  image_url text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.variants (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.products(id),
  color text not null, hex text not null default '#cccccc' check (hex ~ '^#[0-9a-fA-F]{6}$'),
  size text not null,
  stock int not null default 0 check (stock >= 0),
  active boolean not null default true,
  unique (product_id, color, size)
);

-- ต้นทุนแยกตาราง เพื่อให้เห็นได้เฉพาะเจ้าของกับบัญชี
create table public.variant_costs (
  variant_id bigint primary key references public.variants(id),
  cost_lak numeric not null default 0 check (cost_lak >= 0)
);

create sequence public.order_no_seq start 1001;
create table public.orders (
  id bigint generated always as identity primary key,
  no text not null unique default 'LB' || nextval('public.order_no_seq'),
  channel text not null check (channel in ('web','page','store')),
  status text not null default 'new'
    check (status in ('new','confirmed','packed','shipping','delivered','cancelled')),
  pay_method text not null check (pay_method in ('transfer','cod','cash')),
  pay_status text not null default 'unpaid'
    check (pay_status in ('unpaid','collected','paid','refunded')),
  currency text not null check (currency in ('LAK','THB','USD')),
  rate numeric not null,
  subtotal_lak numeric not null, discount_lak numeric not null default 0,
  shipping_lak numeric not null default 0, total_lak numeric not null check (total_lak >= 0),
  total_cur numeric not null,
  customer_name text not null default '', phone text not null default '',
  address text not null default '', note text not null default '',
  courier text not null default '', tracking text not null default '',
  driver_id uuid references public.staff(user_id) on delete set null,
  created_by uuid, created_at timestamptz not null default now(),
  paid_at timestamptz, delivered_at timestamptz
);
create index on public.orders (created_at desc);
create index on public.orders (paid_at);
create index on public.orders (driver_id);
create index on public.orders (phone);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders(id),
  variant_id bigint not null references public.variants(id),
  name text not null, color text not null, size text not null,
  qty int not null check (qty > 0), price_lak numeric not null
);
create index on public.order_items (order_id);
create index on public.order_items (variant_id);
create table public.order_item_costs (
  item_id bigint primary key references public.order_items(id),
  cost_lak numeric not null
);

create table public.stock_moves (
  id bigint generated always as identity primary key,
  variant_id bigint not null references public.variants(id),
  kind text not null check (kind in ('receive','sale','cancel','adjust')),
  qty int not null, balance int not null, note text not null default '',
  by_name text not null default '', created_at timestamptz not null default now()
);
create index on public.stock_moves (variant_id);
create index on public.stock_moves (created_at desc);

create table public.expenses (
  id bigint generated always as identity primary key,
  spent_on date not null, category text not null, note text not null default '',
  amount numeric not null check (amount > 0),
  currency text not null check (currency in ('LAK','THB','USD')),
  amount_lak numeric not null, by_name text not null default '',
  created_at timestamptz not null default now()
);
create index on public.expenses (spent_on);

-- ---------- สิทธิ์ ----------
create function private.my_role() returns text language sql stable security definer set search_path = '' as
$$ select coalesce((select role from public.staff where user_id = (select auth.uid())), 'none') $$;
create function private.my_name() returns text language sql stable security definer set search_path = '' as
$$ select coalesce((select coalesce(nullif(name,''), email) from public.staff where user_id = (select auth.uid())), '') $$;
create function private.need(variadic roles text[]) returns void language plpgsql stable security definer set search_path = '' as
$$ begin if not (private.my_role() = any(roles)) then raise exception 'forbidden'; end if; end $$;
revoke all on all functions in schema private from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.my_role() to anon, authenticated;

alter table public.settings enable row level security;
alter table public.staff enable row level security;
alter table public.products enable row level security;
alter table public.variants enable row level security;
alter table public.variant_costs enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_item_costs enable row level security;
alter table public.stock_moves enable row level security;
alter table public.expenses enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant select on public.settings, public.products, public.variants to anon, authenticated;
grant select on public.staff, public.variant_costs, public.orders, public.order_items,
  public.order_item_costs, public.stock_moves, public.expenses to authenticated;

create policy read_settings on public.settings for select to anon, authenticated using (true);
create policy read_products on public.products for select to anon, authenticated
  using (active or (select private.my_role()) in ('owner','sales','stock','accountant'));
create policy read_variants on public.variants for select to anon, authenticated
  using (active or (select private.my_role()) in ('owner','sales','stock','accountant'));
create policy read_costs on public.variant_costs for select to authenticated
  using ((select private.my_role()) in ('owner','accountant'));
create policy read_staff on public.staff for select to authenticated
  using (user_id = (select auth.uid()) or (select private.my_role()) = 'owner'
    or (role = 'driver' and (select private.my_role()) in ('sales','stock')));
create policy read_orders on public.orders for select to authenticated
  using ((select private.my_role()) in ('owner','sales','stock','accountant')
    or ((select private.my_role()) = 'driver' and driver_id = (select auth.uid())));
create policy read_items on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id)); -- ใช้สิทธิ์ของตาราง orders
create policy read_item_costs on public.order_item_costs for select to authenticated
  using ((select private.my_role()) in ('owner','accountant'));
create policy read_moves on public.stock_moves for select to authenticated
  using ((select private.my_role()) in ('owner','stock','accountant'));
create policy read_expenses on public.expenses for select to authenticated
  using ((select private.my_role()) in ('owner','accountant'));

-- พนักงานสมัครเองได้ แต่ยังเข้าไม่ได้จนกว่าเจ้าของจะกำหนดตำแหน่ง
create function private.on_signup() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.staff(user_id, email, name)
  values (new.id, coalesce(new.email,''), left(coalesce(new.raw_user_meta_data->>'name',''), 80));
  return new;
end $$;
create trigger lerd_on_signup after insert on auth.users for each row execute function private.on_signup();

-- ---------- ฟังก์ชันภายใน ----------
create function private.rate_of(cur text) returns numeric language plpgsql stable security definer set search_path = '' as $$
declare s public.settings;
begin
  select * into s from public.settings where id = 1;
  return case cur when 'LAK' then 1 when 'THB' then s.thb_lak when 'USD' then s.usd_lak else null end;
end $$;

create function private.move(v bigint, k text, q int, n text) returns void language plpgsql security definer set search_path = '' as $$
declare b int;
begin
  update public.variants set stock = stock + q where id = v and stock + q >= 0 returning stock into b;
  if not found then
    raise exception 'out_of_stock:%', (select p.name || ' ' || x.color || ' ' || x.size
      from public.variants x join public.products p on p.id = x.product_id where x.id = v);
  end if;
  insert into public.stock_moves(variant_id, kind, qty, balance, note, by_name)
  values (v, k, q, b, coalesce(n,''), private.my_name());
end $$;

-- ราคาคิดจากฐานข้อมูลเสมอ ไม่เชื่อราคาที่ส่งมาจากหน้าเว็บ
create function private.make_order(p jsonb, ch text, st text, disc numeric, ship numeric) returns public.orders
language plpgsql security definer set search_path = '' as $$
declare o public.orders; it record; sub numeric := 0; r numeric; iid bigint; cur text := p->>'currency'; tot numeric;
begin
  if jsonb_typeof(p->'items') is distinct from 'array' or jsonb_array_length(p->'items') not between 1 and 30 then raise exception 'empty_cart'; end if;
  r := private.rate_of(cur);
  if r is null then raise exception 'bad_input'; end if;
  insert into public.orders(channel, status, pay_method, currency, rate, subtotal_lak, total_lak, total_cur,
    customer_name, phone, address, note, created_by)
  values (ch, st, p->>'pay_method', cur, r, 0, 0, 0, left(trim(coalesce(p->>'name','')),120),
    left(regexp_replace(coalesce(p->>'phone',''),'[^0-9+]','','g'),20), left(trim(coalesce(p->>'address','')),500),
    left(trim(coalesce(p->>'note','')),500), auth.uid()) returning * into o;
  for it in
    select v.id, sum(e.qty)::int as qty, max(v.color) color, max(v.size) size, max(pr.name) as name, max(pr.price_lak) price
    from jsonb_to_recordset(p->'items') as e(variant_id bigint, qty int)
    join public.variants v on v.id = e.variant_id and v.active
    join public.products pr on pr.id = v.product_id and pr.active and pr.price_lak > 0
    where e.qty between 1 and 100
    group by v.id order by v.id
  loop
    perform private.move(it.id, 'sale', -it.qty, o.no);
    insert into public.order_items(order_id, variant_id, name, color, size, qty, price_lak)
    values (o.id, it.id, it.name, it.color, it.size, it.qty, it.price) returning id into iid;
    insert into public.order_item_costs(item_id, cost_lak)
    values (iid, coalesce((select cost_lak from public.variant_costs where variant_id = it.id), 0));
    sub := sub + it.qty * it.price;
  end loop;
  if (select coalesce(sum(qty),0) from public.order_items where order_id = o.id)
     <> (select coalesce(sum(e.qty),0) from jsonb_to_recordset(p->'items') as e(variant_id bigint, qty int)) or sub = 0
  then raise exception 'item_unavailable'; end if;
  if disc < 0 or disc > sub or ship < 0 then raise exception 'bad_input'; end if;
  tot := sub - disc + ship;
  update public.orders set subtotal_lak = sub, discount_lak = disc, shipping_lak = ship, total_lak = tot,
    total_cur = round(tot / r, case cur when 'USD' then 2 else 0 end)
  where id = o.id returning * into o;
  return o;
end $$;

-- ---------- ลูกค้า ----------
create function public.place_order(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare o public.orders; s public.settings; sub numeric; ph text := regexp_replace(coalesce(p->>'phone',''),'[^0-9+]','','g');
begin
  if length(trim(coalesce(p->>'name',''))) < 2 or length(ph) < 8 or length(trim(coalesce(p->>'address',''))) < 5
     or coalesce(p->>'pay_method','') not in ('transfer','cod') then raise exception 'bad_input'; end if;
  if jsonb_typeof(p->'items') is distinct from 'array' then raise exception 'empty_cart'; end if;
  if (select coalesce(sum(qty),0) from jsonb_to_recordset(p->'items') as e(qty int)) > 20 then raise exception 'too_many'; end if;
  perform pg_advisory_xact_lock(hashtext(left(ph,20)));
  if (select count(*) from public.orders where phone = left(ph,20) and status = 'new' and channel = 'web') >= 5 then raise exception 'too_many'; end if;
  select * into s from public.settings where id = 1;
  select coalesce(sum(e.qty * pr.price_lak),0) into sub
    from jsonb_to_recordset(p->'items') as e(variant_id bigint, qty int)
    join public.variants v on v.id = e.variant_id join public.products pr on pr.id = v.product_id;
  o := private.make_order(p, 'web', 'new', 0,
    case when s.free_ship_lak > 0 and sub >= s.free_ship_lak then 0 else s.shipping_lak end);
  return jsonb_build_object('no', o.no, 'total_lak', o.total_lak, 'total_cur', o.total_cur, 'currency', o.currency, 'pay_method', o.pay_method);
end $$;

create function public.track_order(p_no text, p_phone text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('no', o.no, 'status', o.status, 'pay_status', o.pay_status, 'pay_method', o.pay_method,
    'currency', o.currency, 'total_cur', o.total_cur, 'courier', o.courier, 'tracking', o.tracking, 'created_at', o.created_at,
    'items', (select jsonb_agg(jsonb_build_object('name', i.name, 'color', i.color, 'size', i.size, 'qty', i.qty)) from public.order_items i where i.order_id = o.id))
  from public.orders o where o.no = upper(trim(p_no)) and length(o.phone) >= 8
    and o.phone = regexp_replace(p_phone,'[^0-9+]','','g')
$$;

-- ---------- ทีมงาน ----------
create function public.create_sale(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare o public.orders; ch text := p->>'channel';
begin
  perform private.need('owner','sales');
  if ch = 'store' then
    if coalesce(p->>'pay_method','') not in ('cash','transfer') then raise exception 'bad_input'; end if;
  elsif ch = 'page' then
    if length(trim(coalesce(p->>'name',''))) < 2 or length(regexp_replace(coalesce(p->>'phone',''),'[^0-9+]','','g')) < 8
       or length(trim(coalesce(p->>'address',''))) < 5 then raise exception 'bad_input'; end if;
  else raise exception 'bad_input'; end if;
  o := private.make_order(p, ch, case ch when 'store' then 'delivered' else 'confirmed' end,
    coalesce((p->>'discount_lak')::numeric,0), coalesce((p->>'shipping_lak')::numeric,0));
  if ch = 'store' then
    update public.orders set pay_status = 'paid', paid_at = now(), delivered_at = now() where id = o.id;
  end if;
  return jsonb_build_object('no', o.no, 'total_lak', o.total_lak, 'total_cur', o.total_cur, 'currency', o.currency);
end $$;

create function public.set_order_status(p_id bigint, p_status text, p jsonb default '{}') returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders; r text := private.my_role(); it record; ok boolean; drv uuid := nullif(p->>'driver_id','')::uuid;
begin
  perform private.need('owner','sales','stock','driver');
  select * into o from public.orders where id = p_id for update;
  if not found then raise exception 'not_found'; end if;
  ok := case p_status
    when 'confirmed' then o.status = 'new' and r in ('owner','sales')
    when 'packed' then o.status = 'confirmed' and r in ('owner','sales','stock')
    when 'shipping' then o.status in ('packed','shipping') and r in ('owner','sales','stock')
    when 'delivered' then o.status = 'shipping' and (r in ('owner','sales') or (r = 'driver' and o.driver_id = auth.uid()))
    when 'cancelled' then (o.status in ('new','confirmed','packed','shipping') and r in ('owner','sales')) or (o.status = 'delivered' and r = 'owner')
    else false end;
  if ok is not true then raise exception 'bad_status'; end if;
  if p_status = 'shipping' then
    if drv is not null and not exists (select 1 from public.staff where user_id = drv and role = 'driver') then raise exception 'bad_input'; end if;
    update public.orders set status = 'shipping', courier = left(coalesce(p->>'courier',''),80),
      tracking = left(coalesce(p->>'tracking',''),80), driver_id = drv where id = p_id;
  elsif p_status = 'delivered' then
    update public.orders set status = 'delivered', delivered_at = now(),
      pay_status = case when pay_method = 'cod' and pay_status = 'unpaid' then 'collected' else pay_status end where id = p_id;
  elsif p_status = 'cancelled' then
    for it in select variant_id, qty from public.order_items where order_id = p_id order by variant_id loop
      perform private.move(it.variant_id, 'cancel', it.qty, o.no);
    end loop;
    update public.orders set status = 'cancelled',
      pay_status = case when pay_status in ('paid','collected') then 'refunded' else pay_status end where id = p_id;
  else
    update public.orders set status = p_status where id = p_id;
  end if;
end $$;

create function public.confirm_payment(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner','sales','accountant');
  update public.orders set pay_status = 'paid', paid_at = now()
  where id = p_id and pay_status in ('unpaid','collected') and status <> 'cancelled'
    -- เงินสดที่คนส่งเก็บมา ให้เจ้าของหรือบัญชีเป็นคนรับยอด
    and (pay_status = 'unpaid' or private.my_role() in ('owner','accountant'));
  if not found then raise exception 'bad_status'; end if;
end $$;

create function public.save_product(p jsonb) returns bigint language plpgsql security definer set search_path = '' as $$
declare pid bigint := nullif(p->>'id','')::bigint; v record; vid bigint; isnew boolean; c numeric;
begin
  perform private.need('owner','sales');
  if length(trim(coalesce(p->>'code',''))) = 0 or length(trim(coalesce(p->>'name',''))) = 0
     or coalesce((p->>'price_lak')::numeric,-1) < 0 or jsonb_typeof(p->'variants') is distinct from 'array' then raise exception 'bad_input'; end if;
  c := case when private.my_role() = 'owner' then greatest(coalesce((p->>'cost_lak')::numeric,0),0) else 0 end;
  if pid is null then
    insert into public.products(code, name, name_lo, category, description, price_lak, old_price_lak, image_url, active)
    values (upper(trim(p->>'code')), trim(p->>'name'), coalesce(p->>'name_lo',''), coalesce(p->>'category','heels'), coalesce(p->>'description',''),
      (p->>'price_lak')::numeric, nullif(p->>'old_price_lak','')::numeric, coalesce(p->>'image_url',''), coalesce((p->>'active')::boolean,true))
    returning id into pid;
  else
    update public.products set code = upper(trim(p->>'code')), name = trim(p->>'name'), name_lo = coalesce(p->>'name_lo',''), category = coalesce(p->>'category','heels'),
      description = coalesce(p->>'description',''), price_lak = (p->>'price_lak')::numeric, old_price_lak = nullif(p->>'old_price_lak','')::numeric,
      image_url = coalesce(p->>'image_url',''), active = coalesce((p->>'active')::boolean,true) where id = pid;
    if not found then raise exception 'not_found'; end if;
  end if;
  update public.variants set active = false where product_id = pid;
  for v in select * from jsonb_to_recordset(p->'variants') as x(color text, hex text, size text) loop
    insert into public.variants(product_id, color, hex, size) values (pid, trim(v.color), v.hex, trim(v.size))
    on conflict (product_id, color, size) do update set active = true, hex = excluded.hex returning id, (xmax = 0) into vid, isnew;
    if isnew then insert into public.variant_costs(variant_id, cost_lak) values (vid, c); end if;
  end loop;
  -- ห้ามเอาสี/ไซซ์ที่ยังมีของในสต็อกออก
  if exists (select 1 from public.variants where product_id = pid and not active and stock > 0) then raise exception 'variant_has_stock'; end if;
  return pid;
end $$;

-- รับของเข้า: ต้นทุนเฉลี่ยถ่วงน้ำหนัก (คนที่ใส่ต้นทุนได้คือเจ้าของกับบัญชี)
create function public.receive_stock(p_variant bigint, p_qty int, p_cost numeric, p_currency text, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare s int; c numeric; n numeric;
begin
  perform private.need('owner','stock','accountant');
  if p_qty is null or p_qty not between 1 and 100000 or p_cost < 0 then raise exception 'bad_input'; end if;
  select stock into s from public.variants where id = p_variant for update;
  if not found then raise exception 'not_found'; end if;
  if p_cost is not null and private.my_role() in ('owner','accountant') then
    n := p_cost * private.rate_of(p_currency);
    if n is null then raise exception 'bad_input'; end if;
    select cost_lak into c from public.variant_costs where variant_id = p_variant;
    n := round((s * coalesce(c, n) + p_qty * n) / (s + p_qty));
    insert into public.variant_costs values (p_variant, n) on conflict (variant_id) do update set cost_lak = excluded.cost_lak;
  end if;
  perform private.move(p_variant, 'receive', p_qty, left(p_note,200));
end $$;

create function public.adjust_stock(p_variant bigint, p_count int, p_note text) returns void language plpgsql security definer set search_path = '' as $$
declare s int;
begin
  perform private.need('owner','stock');
  if p_count is null or p_count < 0 or length(trim(coalesce(p_note,''))) = 0 then raise exception 'bad_input'; end if;
  select stock into s from public.variants where id = p_variant for update;
  if not found then raise exception 'not_found'; end if;
  if s <> p_count then perform private.move(p_variant, 'adjust', p_count - s, left(p_note,200)); end if;
end $$;

create function public.add_expense(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner','accountant');
  insert into public.expenses(spent_on, category, note, amount, currency, amount_lak, by_name)
  values ((p->>'spent_on')::date, left(p->>'category',60), left(coalesce(p->>'note',''),200), (p->>'amount')::numeric, p->>'currency',
    round((p->>'amount')::numeric * private.rate_of(p->>'currency')), private.my_name());
end $$;
create function public.delete_expense(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin perform private.need('owner','accountant'); delete from public.expenses where id = p_id; end $$;

create function public.save_settings(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner','accountant');
  update public.settings set thb_lak = (p->>'thb_lak')::numeric, usd_lak = (p->>'usd_lak')::numeric, updated_at = now() where id = 1;
  if private.my_role() = 'owner' then
    update public.settings set shipping_lak = (p->>'shipping_lak')::numeric, free_ship_lak = (p->>'free_ship_lak')::numeric,
      low_stock = (p->>'low_stock')::int, phone = coalesce(p->>'phone',''), whatsapp = coalesce(p->>'whatsapp',''),
      facebook = coalesce(p->>'facebook',''), address = coalesce(p->>'address',''), bank_info = coalesce(p->>'bank_info','') where id = 1;
  end if;
end $$;

create function public.set_staff(p_user uuid, p_name text, p_role text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner');
  if p_user = auth.uid() and p_role <> 'owner' then raise exception 'own_role'; end if;
  update public.staff set name = left(coalesce(p_name,''),80), role = p_role where user_id = p_user;
  if not found then raise exception 'not_found'; end if;
end $$;

-- ยอดขายนับเมื่อรับเงินแล้ว (paid) ตามวันที่รับเงิน เวลาเวียงจันทน์
create function public.report(p_from date, p_to date) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare res jsonb;
begin
  perform private.need('owner','accountant');
  with o as (
    select x.*, (x.paid_at at time zone 'Asia/Vientiane')::date as d,
      (select coalesce(sum(i.qty * c.cost_lak),0) from public.order_items i join public.order_item_costs c on c.item_id = i.id where i.order_id = x.id) as cogs
    from public.orders x where x.pay_status = 'paid' and x.status <> 'cancelled'
      and x.paid_at >= (p_from::timestamp at time zone 'Asia/Vientiane') and x.paid_at < ((p_to + 1)::timestamp at time zone 'Asia/Vientiane')
  ), e as (select * from public.expenses where spent_on between p_from and p_to),
  t as (select i.name, sum(i.qty)::int qty, sum(i.qty * i.price_lak) sales, sum(i.qty * (i.price_lak - c.cost_lak)) profit
    from o join public.order_items i on i.order_id = o.id join public.order_item_costs c on c.item_id = i.id
    group by i.name order by sum(i.qty) desc, i.name limit 10)
  select jsonb_build_object(
    'sales', (select coalesce(sum(total_lak),0) from o), 'orders', (select count(*) from o),
    'cogs', (select coalesce(sum(cogs),0) from o), 'expenses', (select coalesce(sum(amount_lak),0) from e),
    'by_channel', (select coalesce(jsonb_agg(z),'[]') from (select channel k, count(*) n, sum(total_lak) v from o group by 1 order by 3 desc) z),
    'by_currency', (select coalesce(jsonb_agg(z),'[]') from (select currency k, count(*) n, sum(total_cur) v from o group by 1 order by 1) z),
    'by_day', (select coalesce(jsonb_agg(z),'[]') from (select d, sum(total_lak) v, sum(total_lak - cogs) p from o group by 1 order by 1) z),
    'by_expense', (select coalesce(jsonb_agg(z),'[]') from (select category k, sum(amount_lak) v from e group by 1 order by 2 desc) z),
    'top', (select coalesce(jsonb_agg(t),'[]') from t),
    'receivable', (select coalesce(sum(total_lak),0) from public.orders where pay_status in ('unpaid','collected') and status <> 'cancelled'),
    'stock_value', (select coalesce(sum(v.stock * c.cost_lak),0) from public.variants v join public.variant_costs c on c.variant_id = v.id)
  ) into res;
  return res;
end $$;

revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.my_role() to anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
grant execute on function public.place_order(jsonb), public.track_order(text,text) to anon, authenticated;
grant execute on function public.create_sale(jsonb), public.set_order_status(bigint,text,jsonb), public.confirm_payment(bigint),
  public.save_product(jsonb), public.receive_stock(bigint,int,numeric,text,text), public.adjust_stock(bigint,int,text),
  public.add_expense(jsonb), public.delete_expense(bigint), public.save_settings(jsonb), public.set_staff(uuid,text,text),
  public.report(date,date) to authenticated;

-- เรตตั้งต้นเป็นตัวเลขตัวอย่าง เจ้าของต้องแก้ในหน้าตั้งค่าก่อนเปิดขาย
insert into public.settings(id, thb_lak, usd_lak, shipping_lak) values (1, 650, 21500, 30000);
