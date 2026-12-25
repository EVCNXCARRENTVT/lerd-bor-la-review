-- QR รับเงินของร้าน และสลิปโอนเงินของลูกค้า (รันต่อจาก customers.sql แล้วตามด้วย slips.sql)
alter table public.settings add column qr_url text not null default '';
alter table public.orders add column slip_path text not null default '';

create function public.set_payment_qr(p_url text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner');
  update public.settings set qr_url = coalesce(p_url,''), updated_at = now() where id = 1;
end $$;
revoke all on function public.set_payment_qr(text) from public, anon, authenticated;
grant execute on function public.set_payment_qr(text) to authenticated;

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
