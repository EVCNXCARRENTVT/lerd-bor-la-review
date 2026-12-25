-- ประวัติออเดอร์: ใครกดขั้นตอนไหนเมื่อไร ให้หลังบ้านดูว่าของและเงินอยู่ที่ใคร
alter table public.orders add column history jsonb not null default '[]';
create function private.log_order() returns trigger language plpgsql security definer set search_path = '' as $$
declare who text; e jsonb;
begin
  if tg_op = 'UPDATE' and new.status = old.status and new.pay_status = old.pay_status then return new; end if;
  select coalesce(nullif(s.name,''), s.email) into who from public.staff s where s.user_id = auth.uid() and s.role <> 'pending';
  e := jsonb_build_object('s', new.status, 'p', new.pay_status, 'by', coalesce(who, 'ลูกค้า'), 'at', now());
  if new.driver_id is not null then
    e := e || jsonb_build_object('driver', (select coalesce(nullif(s.name,''), s.email) from public.staff s where s.user_id = new.driver_id));
  end if;
  new.history := new.history || jsonb_build_array(e);
  return new;
end $$;
create trigger orders_history before insert or update on public.orders for each row execute function private.log_order();
