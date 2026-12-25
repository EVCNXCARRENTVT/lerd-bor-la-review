-- รูปหลายมุม, รีวิวจากผู้ซื้อจริง, บัญชีลูกค้า (รันต่อจาก schema.sql)
alter table public.products add column images jsonb not null default '[]'
  check (jsonb_typeof(images) = 'array' and jsonb_array_length(images) <= 8);

create table public.customers (
  id bigint generated always as identity primary key,
  phone text not null unique, name text not null, address text not null default '',
  pin_hash text not null, fails int not null default 0, locked_until timestamptz,
  created_at timestamptz not null default now()
);
create table public.customer_sessions (
  token_hash text primary key,
  customer_id bigint not null references public.customers(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index on public.customer_sessions (customer_id);
alter table public.orders add column customer_id bigint references public.customers(id) on delete set null;
create index on public.orders (customer_id);

create table public.reviews (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.products(id),
  order_id bigint not null references public.orders(id),
  name text not null, rating int not null check (rating between 1 and 5), body text not null default '',
  visible boolean not null default true, created_at timestamptz not null default now(),
  unique (order_id, product_id)
);
create index on public.reviews (product_id);

-- ตารางลูกค้าเข้าถึงได้ผ่านฟังก์ชันเท่านั้น
alter table public.customers enable row level security;
alter table public.customer_sessions enable row level security;
alter table public.reviews enable row level security;
revoke all on public.customers, public.customer_sessions, public.reviews from anon, authenticated;
grant select (id, product_id, name, rating, body, visible, created_at) on public.reviews to anon, authenticated;
create policy read_reviews on public.reviews for select to anon, authenticated
  using (visible or (select private.my_role()) in ('owner','sales'));

create function private.customer_of(t text) returns bigint language sql stable security definer set search_path = '' as $$
  select customer_id from public.customer_sessions
  where token_hash = encode(extensions.digest(coalesce(t,''), 'sha256'), 'hex') and created_at > now() - interval '90 days'
$$;
create function private.new_session(c bigint) returns text language plpgsql security definer set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  delete from public.customer_sessions where customer_id = c and created_at < now() - interval '90 days';
  insert into public.customer_sessions(token_hash, customer_id) values (encode(extensions.digest(t, 'sha256'), 'hex'), c);
  return t;
end $$;

-- คืนค่า {error} แทนการ raise ตอนรหัสผิด เพื่อให้ตัวนับครั้งที่ผิดถูกบันทึก
create function public.customer_register(p_name text, p_phone text, p_pin text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare ph text := left(regexp_replace(coalesce(p_phone,''),'[^0-9+]','','g'),20); c bigint;
begin
  if length(trim(coalesce(p_name,''))) < 2 or length(ph) < 8 or length(coalesce(p_pin,'')) not between 6 and 60 then raise exception 'bad_input'; end if;
  insert into public.customers(phone, name, pin_hash) values (ph, left(trim(p_name),120), extensions.crypt(p_pin, extensions.gen_salt('bf')))
    on conflict (phone) do nothing returning id into c;
  if c is null then return jsonb_build_object('error','phone_used'); end if;
  return jsonb_build_object('token', private.new_session(c));
end $$;

create function public.customer_login(p_phone text, p_pin text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c public.customers;
begin
  select * into c from public.customers where phone = left(regexp_replace(coalesce(p_phone,''),'[^0-9+]','','g'),20) for update;
  if not found then return jsonb_build_object('error','bad_login'); end if;
  if c.locked_until > now() then return jsonb_build_object('error','locked'); end if;
  if extensions.crypt(coalesce(p_pin,''), c.pin_hash) <> c.pin_hash then
    update public.customers set fails = case when fails >= 4 then 0 else fails + 1 end,
      locked_until = case when fails >= 4 then now() + interval '15 minutes' end where id = c.id;
    return jsonb_build_object('error','bad_login');
  end if;
  update public.customers set fails = 0, locked_until = null where id = c.id;
  return jsonb_build_object('token', private.new_session(c.id));
end $$;

create function public.customer_me(p_token text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', c.name, 'phone', c.phone, 'address', c.address, 'orders', coalesce((
    select jsonb_agg(z order by z.id desc) from (
      select o.id, o.no, o.status, o.pay_status, o.pay_method, o.currency, o.total_cur, o.courier, o.tracking, o.created_at, o.phone,
        (select jsonb_agg(jsonb_build_object('name', i.name, 'color', i.color, 'size', i.size, 'qty', i.qty, 'product_id', v.product_id,
           'reviewed', exists (select 1 from public.reviews r where r.order_id = o.id and r.product_id = v.product_id)) order by i.id)
         from public.order_items i join public.variants v on v.id = i.variant_id where i.order_id = o.id) as items
      from public.orders o where o.customer_id = c.id order by o.id desc limit 50) z), '[]'))
  from public.customers c where c.id = private.customer_of(p_token)
$$;

create function public.customer_save(p_token text, p_name text, p_address text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if length(trim(coalesce(p_name,''))) < 2 then raise exception 'bad_input'; end if;
  update public.customers set name = left(trim(p_name),120), address = left(trim(coalesce(p_address,'')),500) where id = private.customer_of(p_token);
  if not found then raise exception 'login_again'; end if;
end $$;

create function public.customer_logout(p_token text) returns void language sql security definer set search_path = '' as $$
  delete from public.customer_sessions where token_hash = encode(extensions.digest(coalesce(p_token,''), 'sha256'), 'hex')
$$;

-- ลูกค้าลืมรหัส: เจ้าของ/แอดมินขายตั้งรหัสใหม่ให้
create function public.set_customer_pin(p_phone text, p_pin text) returns void language plpgsql security definer set search_path = '' as $$
declare c bigint;
begin
  perform private.need('owner','sales');
  if length(coalesce(p_pin,'')) not between 6 and 60 then raise exception 'bad_input'; end if;
  update public.customers set pin_hash = extensions.crypt(p_pin, extensions.gen_salt('bf')), fails = 0, locked_until = null
    where phone = left(regexp_replace(coalesce(p_phone,''),'[^0-9+]','','g'),20) returning id into c;
  if c is null then raise exception 'not_found'; end if;
  delete from public.customer_sessions where customer_id = c;
end $$;

-- รีวิวได้เฉพาะคนที่สั่งรุ่นนั้นและได้รับของแล้ว
create function public.add_review(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders; pid bigint := (p->>'product_id')::bigint;
begin
  select * into o from public.orders where no = upper(trim(p->>'no')) and length(phone) >= 8
    and phone = regexp_replace(coalesce(p->>'phone',''),'[^0-9+]','','g');
  if not found or o.status <> 'delivered' or not exists (select 1 from public.order_items i join public.variants v on v.id = i.variant_id
    where i.order_id = o.id and v.product_id = pid) then raise exception 'not_buyer'; end if;
  if length(trim(coalesce(p->>'name',''))) < 1 or coalesce((p->>'rating')::int,0) not between 1 and 5 then raise exception 'bad_input'; end if;
  insert into public.reviews(product_id, order_id, name, rating, body)
  values (pid, o.id, left(trim(p->>'name'),40), (p->>'rating')::int, left(trim(coalesce(p->>'body','')),500))
  on conflict (order_id, product_id) do nothing;
  if not found then raise exception 'reviewed'; end if;
end $$;

create function public.set_review(p_id bigint, p_visible boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner','sales');
  update public.reviews set visible = p_visible where id = p_id;
end $$;

create function public.set_product_images(p_id bigint, p_images jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner','sales');
  update public.products set images = coalesce(p_images,'[]') where id = p_id;
end $$;

-- ผูกออเดอร์กับบัญชีลูกค้าที่เข้าสู่ระบบ
create or replace function public.place_order(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare cid bigint; o public.orders; s public.settings; sub numeric; ph text := regexp_replace(coalesce(p->>'phone',''),'[^0-9+]','','g');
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
  cid := private.customer_of(p->>'token');
  if cid is not null then
    update public.orders set customer_id = cid where id = o.id;
    update public.customers set address = o.address where id = cid;
  end if;
  return jsonb_build_object('no', o.no, 'total_lak', o.total_lak, 'total_cur', o.total_cur, 'currency', o.currency, 'pay_method', o.pay_method);
end $$;

revoke all on function private.customer_of(text), private.new_session(bigint) from public, anon, authenticated;
revoke all on function public.customer_register(text,text,text), public.customer_login(text,text), public.customer_me(text),
  public.customer_save(text,text,text), public.customer_logout(text), public.set_customer_pin(text,text), public.add_review(jsonb),
  public.set_review(bigint,boolean), public.set_product_images(bigint,jsonb) from public, anon, authenticated;
grant execute on function public.customer_register(text,text,text), public.customer_login(text,text), public.customer_me(text),
  public.customer_save(text,text,text), public.customer_logout(text), public.add_review(jsonb) to anon, authenticated;
grant execute on function public.set_customer_pin(text,text), public.set_review(bigint,boolean), public.set_product_images(bigint,jsonb) to authenticated;
