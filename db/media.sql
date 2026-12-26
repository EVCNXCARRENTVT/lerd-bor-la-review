-- คลิปสินค้า และรูปในรีวิวลูกค้า (รันต่อจาก notify_wa.sql)
alter table public.products add column video_url text not null default '';
grant select (video_url) on public.products to anon, authenticated;
alter table public.reviews add column photos jsonb not null default '[]';
update storage.buckets set file_size_limit = 31457280, allowed_mime_types = array['image/jpeg','image/png','image/webp','video/mp4','video/quicktime','video/webm'] where id = 'products';

create function public.set_product_video(p_id bigint, p_url text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner','sales');
  if coalesce(p_url,'') <> '' and p_url !~ '^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/products/[0-9a-f-]{36}\.(mp4|mov|webm)$' then raise exception 'bad_input'; end if;
  update public.products set video_url = coalesce(p_url,'') where id = p_id;
end $$;
revoke all on function public.set_product_video(bigint,text) from public, anon, authenticated;
grant execute on function public.set_product_video(bigint,text) to authenticated;

-- รูปรีวิวเก็บในแถวรีวิว ผ่านการตรวจว่าเป็นผู้ซื้อจริงแล้วเท่านั้น จึงไม่ต้องเปิดที่อัปโหลดสาธารณะ
create or replace function public.add_review(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders; pid bigint := (p->>'product_id')::bigint; ph jsonb := coalesce(p->'photos','[]');
begin
  select * into o from public.orders where no = upper(trim(p->>'no')) and length(phone) >= 8
    and phone = regexp_replace(coalesce(p->>'phone',''),'[^0-9+]','','g');
  if not found or o.status <> 'delivered' or not exists (select 1 from public.order_items i join public.variants v on v.id = i.variant_id
    where i.order_id = o.id and v.product_id = pid) then raise exception 'not_buyer'; end if;
  if length(trim(coalesce(p->>'name',''))) < 1 or coalesce((p->>'rating')::int,0) not between 1 and 5 then raise exception 'bad_input'; end if;
  if jsonb_typeof(ph) <> 'array' or jsonb_array_length(ph) > 3 or exists (select 1 from jsonb_array_elements_text(ph) x
    where length(x) > 300000 or x !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$') then raise exception 'bad_input'; end if;
  insert into public.reviews(product_id, order_id, name, rating, body, photos)
  values (pid, o.id, left(trim(p->>'name'),40), (p->>'rating')::int, left(trim(coalesce(p->>'body','')),500), ph)
  on conflict (order_id, product_id) do nothing;
  if not found then raise exception 'reviewed'; end if;
end $$;

create function public.review_photos(p_product bigint) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(id, photos), '{}') from (
    select id, photos from public.reviews where product_id = p_product and jsonb_array_length(photos) > 0
      and (visible or (select private.my_role()) in ('owner','sales')) order by id desc limit 20) z
$$;
revoke all on function public.review_photos(bigint) from public, anon, authenticated;
grant execute on function public.review_photos(bigint) to anon, authenticated;
