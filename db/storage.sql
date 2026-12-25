-- ที่เก็บรูปสินค้า (ลูกค้าดูได้ เจ้าของกับแอดมินขายอัปโหลดได้)
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('products','products',true,3145728,array['image/jpeg','image/png','image/webp']);
create policy lerd_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'products' and (select private.my_role()) in ('owner','sales'));
