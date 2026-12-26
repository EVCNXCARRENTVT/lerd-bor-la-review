-- ราคาขายเป็นเงินบาท (รันต่อจาก removesize.sql) บัญชียังเก็บเป็นกีบตามเรทในตั้งค่า
alter table public.products add column price_thb numeric check (price_thb is null or price_thb > 0),
  add column old_price_thb numeric check (old_price_thb is null or old_price_thb > 0);

create function private.sync_thb() returns trigger language plpgsql security definer set search_path = '' as $$
declare r numeric;
begin
  if new.price_thb is not null then
    select thb_lak into r from public.settings where id = 1;
    new.price_lak := round(new.price_thb * r);
    new.old_price_lak := case when new.old_price_thb > new.price_thb then round(new.old_price_thb * r) end;
  end if;
  return new;
end $$;
create trigger products_thb before insert or update on public.products for each row execute function private.sync_thb();

-- เปลี่ยนเรทในตั้งค่าแล้ว ราคากีบของสินค้าบาทเปลี่ยนตาม
create function private.resync_thb() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.products set price_thb = price_thb where price_thb is not null;
  return null;
end $$;
create trigger settings_thb after update of thb_lak on public.settings for each row execute function private.resync_thb();

-- p_price ว่าง = กลับไปขายเป็นกีบ ด้วยราคา p_price_lak
create function public.set_price_thb(p_product bigint, p_price numeric, p_old numeric, p_cost numeric, p_price_lak numeric, p_old_lak numeric)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner','sales');
  if p_price is null then
    update public.products set price_thb = null, old_price_thb = null, price_lak = coalesce(p_price_lak, price_lak),
      old_price_lak = case when p_old_lak > coalesce(p_price_lak, price_lak) then p_old_lak end where id = p_product and price_thb is not null;
  else
    update public.products set price_thb = p_price, old_price_thb = case when p_old > p_price then p_old end where id = p_product;
    if not found then raise exception 'not_found'; end if;
    if p_cost > 0 and private.my_role() = 'owner' then
      update public.variant_costs set cost_lak = round(p_cost * private.rate_of('THB'))
        where variant_id in (select id from public.variants where product_id = p_product);
    end if;
  end if;
end $$;
revoke all on function public.set_price_thb(bigint,numeric,numeric,numeric,numeric,numeric) from public, anon, authenticated;
grant execute on function public.set_price_thb(bigint,numeric,numeric,numeric,numeric,numeric) to authenticated;
