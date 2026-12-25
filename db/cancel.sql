-- ลูกค้ายกเลิกออเดอร์ของตัวเองได้ ก่อนร้านยืนยันและยังไม่ได้โอน (รันต่อจาก addsize.sql)
create function public.customer_cancel(p_token text, p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders; cid bigint := private.customer_of(p_token); it record;
begin
  if cid is null then raise exception 'login_again'; end if;
  select * into o from public.orders where id = p_id and customer_id = cid for update;
  if not found then raise exception 'not_found'; end if;
  if o.status <> 'new' or o.pay_status <> 'unpaid' or o.slip_path <> '' then raise exception 'bad_status'; end if;
  for it in select variant_id, qty from public.order_items where order_id = p_id order by variant_id loop
    perform private.move(it.variant_id, 'cancel', it.qty, o.no);
  end loop;
  update public.orders set status = 'cancelled' where id = p_id;
end $$;
revoke all on function public.customer_cancel(text,bigint) from public, anon, authenticated;
grant execute on function public.customer_cancel(text,bigint) to anon, authenticated;

create or replace function public.customer_me(p_token text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', c.name, 'phone', c.phone, 'address', c.address, 'orders', coalesce((
    select jsonb_agg(z order by z.id desc) from (
      select o.id, o.no, o.status, o.pay_status, o.pay_method, o.currency, o.total_cur, o.courier, o.tracking, o.created_at, o.phone,
        o.slip_path <> '' as has_slip,
        (select jsonb_agg(jsonb_build_object('name', i.name, 'color', i.color, 'size', i.size, 'qty', i.qty, 'product_id', v.product_id,
           'reviewed', exists (select 1 from public.reviews r where r.order_id = o.id and r.product_id = v.product_id)) order by i.id)
         from public.order_items i join public.variants v on v.id = i.variant_id where i.order_id = o.id) as items
      from public.orders o where o.customer_id = c.id order by o.id desc limit 50) z), '[]'))
  from public.customers c where c.id = private.customer_of(p_token)
$$;
