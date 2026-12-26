-- ปุ่มลบสินค้า (เจ้าของเท่านั้น) รันต่อจาก editcolors.sql
alter table public.products add column deleted boolean not null default false;

-- ไม่เคยมีออเดอร์หรือรีวิว ลบจริง ถ้าเคยมี ซ่อนถาวรเพื่อไม่ให้บิลเก่าเสีย
create function public.delete_product(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
declare v record;
begin
  perform private.need('owner');
  perform 1 from public.products where id = p_id for update;
  if not found then raise exception 'not_found'; end if;
  if exists (select 1 from public.order_items i join public.variants x on x.id = i.variant_id where x.product_id = p_id)
     or exists (select 1 from public.reviews where product_id = p_id) then
    for v in select id, stock from public.variants where product_id = p_id and stock > 0 order by id for update loop
      perform private.move(v.id, 'adjust', -v.stock, 'ลบสินค้า');
    end loop;
    update public.variants set active = false where product_id = p_id;
    update public.products set active = false, deleted = true, code = code || '~' || id where id = p_id and not deleted;
  else
    delete from public.variant_costs where variant_id in (select id from public.variants where product_id = p_id);
    delete from public.stock_moves where variant_id in (select id from public.variants where product_id = p_id);
    delete from public.variants where product_id = p_id;
    delete from public.products where id = p_id;
  end if;
end $$;
revoke all on function public.delete_product(bigint) from public, anon, authenticated;
grant execute on function public.delete_product(bigint) to authenticated;
