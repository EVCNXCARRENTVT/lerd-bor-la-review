-- แก้ไข/ลบสีและไซซ์ได้แม้ยังมีตัวเลขสต็อก (รันต่อจาก thb.sql)
create or replace function public.save_product(p jsonb) returns bigint language plpgsql security definer set search_path = '' as $$
declare pid bigint := nullif(p->>'id','')::bigint; v record; vid bigint; isnew boolean; c numeric;
begin
  perform private.need('owner','sales');
  if length(trim(coalesce(p->>'code',''))) = 0 or length(trim(coalesce(p->>'name',''))) = 0
     or coalesce((p->>'price_lak')::numeric,-1) < 0 or jsonb_typeof(p->'variants') is distinct from 'array' then raise exception 'bad_input'; end if;
  c := case when private.my_role() = 'owner' then greatest(coalesce((p->>'cost_lak')::numeric,0),0) else 0 end;
  if pid is null then
    insert into public.products(code, name, name_lo, category, description, price_lak, old_price_lak, image_url, active)
    values (upper(trim(p->>'code')), trim(p->>'name'), coalesce(p->>'name_lo',''), coalesce(p->>'category','heels'), coalesce(p->>'description',''),
      (p->>'price_lak')::numeric, nullif(p->>'old_price_lak','')::numeric, coalesce(p->>'image_url',''), coalesce((p->>'active')::boolean,true))
    returning id into pid;
  else
    update public.products set code = upper(trim(p->>'code')), name = trim(p->>'name'), name_lo = coalesce(p->>'name_lo',''), category = coalesce(p->>'category','heels'),
      description = coalesce(p->>'description',''), price_lak = (p->>'price_lak')::numeric, old_price_lak = nullif(p->>'old_price_lak','')::numeric,
      image_url = coalesce(p->>'image_url',''), active = coalesce((p->>'active')::boolean,true) where id = pid;
    if not found then raise exception 'not_found'; end if;
  end if;
  -- เปลี่ยนชื่อสี: ย้ายสต็อกตามไปด้วย ถ้าชื่อใหม่ยังไม่เคยใช้ในรุ่นนี้
  for v in select * from jsonb_to_recordset(coalesce(p->'renames','[]'::jsonb)) as x("from" text, "to" text) loop
    if trim(coalesce(v."to",'')) <> '' and not exists (select 1 from public.variants where product_id = pid and color = trim(v."to")) then
      update public.variants set color = trim(v."to") where product_id = pid and color = v."from";
    end if;
  end loop;
  update public.variants set active = false where product_id = pid;
  for v in select * from jsonb_to_recordset(p->'variants') as x(color text, hex text, size text) loop
    insert into public.variants(product_id, color, hex, size) values (pid, trim(v.color), v.hex, trim(v.size))
    on conflict (product_id, color, size) do update set active = true, hex = excluded.hex returning id, (xmax = 0) into vid, isnew;
    if isnew then insert into public.variant_costs(variant_id, cost_lak) values (vid, c); end if;
  end loop;
  -- สี/ไซซ์ที่เอาออก ตัดสต็อกเป็น 0 และเก็บประวัติไว้
  for v in select id, stock from public.variants where product_id = pid and not active and stock > 0 order by id for update loop
    perform private.move(v.id, 'adjust', -v.stock, 'ลบสี/ไซซ์ออกจากรุ่น');
  end loop;
  return pid;
end $$;
