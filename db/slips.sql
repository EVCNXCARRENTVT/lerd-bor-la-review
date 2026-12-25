-- ที่เก็บสลิป: ลูกค้าอัปโหลดได้อย่างเดียว เฉพาะเจ้าของ แอดมินขาย บัญชี เปิดดูได้
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('slips','slips',false,3145728,array['image/jpeg']);
create policy lerd_slip_upload on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'slips' and name ~ '^[0-9a-f-]{36}\.jpg$');
create policy lerd_slip_read on storage.objects for select to authenticated
  using (bucket_id = 'slips' and (select private.my_role()) in ('owner','sales','accountant'));
