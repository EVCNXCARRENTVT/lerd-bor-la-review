-- สินค้าขายดีสำหรับป้ายหน้าร้าน: คืนแค่รหัสสินค้าเรียงตามจำนวนที่ขาย (ไม่เปิดเผยออเดอร์หรือยอดเงิน)
-- นับเฉพาะออเดอร์ที่ร้านยืนยันแล้ว ย้อนหลัง 7 วัน
create or replace function public.best_sellers() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(t.product_id order by t.n desc), '[]'::jsonb) from (
    select v.product_id, sum(i.qty) n from public.order_items i
    join public.orders o on o.id = i.order_id join public.variants v on v.id = i.variant_id
    where o.status not in ('new', 'cancelled') and o.created_at > now() - interval '7 days'
    group by v.product_id order by n desc limit 8) t
$$;
revoke all on function public.best_sellers() from public;
grant execute on function public.best_sellers() to anon, authenticated;
