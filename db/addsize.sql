-- ทีมงานเพิ่มสี/ไซซ์และจำนวนจากหน้าสต็อกได้เอง (รันต่อจาก crm.sql)
create function public.add_sizes(p_product bigint, p_color text, p_sizes jsonb, p_qty int) returns int language plpgsql security definer set search_path = '' as $$
declare col text := left(trim(coalesce(p_color,'')),40); sz text; vid bigint; c numeric; hx text; code text; n int := 0;
begin
  perform private.need('owner','sales','stock');
  if col = '' or jsonb_typeof(p_sizes) is distinct from 'array' or jsonb_array_length(p_sizes) not between 1 and 30
     or coalesce(p_qty,-1) not between 0 and 999 then raise exception 'bad_input'; end if;
  select pr.code into code from public.products pr where pr.id = p_product for update;
  if not found then raise exception 'not_found'; end if;
  -- ต้นทุนของไซซ์ใหม่ใช้ค่าเฉลี่ยของรุ่นเดียวกัน
  select coalesce(round(avg(vc.cost_lak)),0) into c from public.variants v join public.variant_costs vc on vc.variant_id = v.id where v.product_id = p_product and vc.cost_lak > 0;
  select v.hex into hx from public.variants v where v.product_id = p_product and v.color = col limit 1;
  for sz in select distinct left(trim(x),20) from jsonb_array_elements_text(p_sizes) x where trim(x) <> '' loop
    select id into vid from public.variants where product_id = p_product and color = col and size = sz;
    if vid is null then
      insert into public.variants(product_id, color, hex, size) values (p_product, col, coalesce(hx,'#cccccc'), sz) returning id into vid;
      insert into public.variant_costs(variant_id, cost_lak) values (vid, c);
    else
      update public.variants set active = true where id = vid;
    end if;
    if p_qty > 0 then perform private.move(vid, 'receive', p_qty, 'เพิ่มจากหน้าสต็อก'); end if;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.add_sizes(bigint,text,jsonb,int) from public, anon, authenticated;
grant execute on function public.add_sizes(bigint,text,jsonb,int) to authenticated;
