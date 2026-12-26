-- ลบไซซ์/สีที่รุ่นนั้นไม่มี แม้ยังมีตัวเลขสต็อกค้าง (รันต่อจาก colors.sql)
create function public.remove_sizes(p_product bigint, p_color text, p_sizes jsonb) returns int language plpgsql security definer set search_path = '' as $$
declare r record; n int := 0;
begin
  perform private.need('owner','sales','stock');
  if jsonb_typeof(p_sizes) is distinct from 'array' or jsonb_array_length(p_sizes) not between 1 and 60 then raise exception 'bad_input'; end if;
  for r in select id, stock from public.variants where product_id = p_product and active
      and (coalesce(p_color,'') = '' or color = p_color) and size in (select jsonb_array_elements_text(p_sizes)) order by id for update loop
    if r.stock > 0 then perform private.move(r.id, 'adjust', -r.stock, 'ลบไซซ์ออกจากรุ่น'); end if;
    update public.variants set active = false where id = r.id;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.remove_sizes(bigint,text,jsonb) from public, anon, authenticated;
grant execute on function public.remove_sizes(bigint,text,jsonb) to authenticated;
