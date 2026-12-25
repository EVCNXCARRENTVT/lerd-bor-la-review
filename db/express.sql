-- ส่งปกติ: ร้านออกค่าส่งให้ ส่วนส่งด่วนภายในวันคิดตามระยะ (รันต่อจาก cod.sql)
alter table public.settings add column express_lak jsonb not null default '[30000,50000,100000]';
alter table public.settings add column couriers jsonb not null default '["รุ่งอรุณ (ຮຸ່ງອາລຸນ)","มีไซ (ມີໄຊ)","อนุสิด (ອານຸສິດ)"]';
alter table public.orders add column express boolean not null default false;
update public.settings set shipping_lak = 0, couriers = '["HAL Express","ANS Express","Mixay Express"]' where id = 1;

create or replace function public.place_order(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare zone int := coalesce(nullif(p->>'express','')::int, 0); fee numeric; cid bigint; o public.orders; s public.settings; sub numeric; ph text := regexp_replace(coalesce(p->>'phone',''),'[^0-9+]','','g');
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
  if zone <> 0 then
    fee := case when zone between 1 and 3 then (s.express_lak->>(zone - 1))::numeric end;
    if fee is null then raise exception 'bad_input'; end if;
  end if;
  o := private.make_order(p, 'web', 'new', 0,
    case when zone <> 0 then fee when s.free_ship_lak > 0 and sub >= s.free_ship_lak then 0 else s.shipping_lak end);
  if zone <> 0 then update public.orders set express = true where id = o.id;
  elsif s.couriers ? coalesce(p->>'courier','') then update public.orders set courier = p->>'courier' where id = o.id; end if;
  if o.pay_method = 'cod' then
    update public.orders set cod_fee_lak = round(subtotal_lak * s.cod_pct / 100),
      total_lak = total_lak + round(subtotal_lak * s.cod_pct / 100),
      total_cur = round((total_lak + round(subtotal_lak * s.cod_pct / 100)) / rate, case currency when 'USD' then 2 else 0 end)
    where id = o.id returning * into o;
  end if;
  if o.pay_method = 'transfer' then
    if coalesce(p->>'slip','') ~ '^[0-9a-f-]{36}\.jpg$' then update public.orders set slip_path = p->>'slip' where id = o.id;
    elsif s.qr_url <> '' then raise exception 'slip_required'; end if;
  end if;
  cid := private.customer_of(p->>'token');
  if cid is not null then
    update public.orders set customer_id = cid where id = o.id;
    update public.customers set address = o.address where id = cid;
  end if;
  return jsonb_build_object('no', o.no, 'total_lak', o.total_lak, 'total_cur', o.total_cur, 'currency', o.currency, 'pay_method', o.pay_method);
end $$;
