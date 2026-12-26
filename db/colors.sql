-- รูปของแต่ละสี (รันต่อจาก media.sql)
alter table public.products add column color_images jsonb not null default '{}';

create function public.set_color_images(p_id bigint, p_map jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner','sales');
  if jsonb_typeof(p_map) is distinct from 'object' or (select count(*) from jsonb_object_keys(p_map)) > 30
     or exists (select 1 from jsonb_each(p_map) e where jsonb_typeof(e.value) <> 'string' or length(e.value #>> '{}') > 500) then raise exception 'bad_input'; end if;
  update public.products set color_images = p_map where id = p_id;
end $$;
revoke all on function public.set_color_images(bigint,jsonb) from public, anon, authenticated;
grant execute on function public.set_color_images(bigint,jsonb) to authenticated;
