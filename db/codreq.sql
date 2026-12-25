-- เก็บวันที่ร้านแจ้งถอนเงิน COD กับคนส่ง (รันต่อจาก cancel.sql)
alter table public.orders add column cod_requested_at timestamptz;
create function public.request_cod(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner','accountant');
  update public.orders set cod_requested_at = now() where id = p_id and pay_status = 'collected' and status <> 'cancelled' and cod_requested_at is null;
  if not found then raise exception 'bad_status'; end if;
end $$;
revoke all on function public.request_cod(bigint) from public, anon, authenticated;
grant execute on function public.request_cod(bigint) to authenticated;
