-- ส่งสรุปรายรับประจำวันเข้า LINE ของเจ้าของ (รันต่อจาก vouchertypes.sql)
-- ต้องเปิด extension ก่อน: create extension if not exists pg_net; create extension if not exists pg_cron;
create table private.notify (
  id int primary key check (id = 1), token text not null default '', line_user text not null default '',
  hour int not null default 21 check (hour between 0 and 23), enabled boolean not null default false,
  last_sent date, last_request bigint
);
revoke all on private.notify from public, anon, authenticated;
insert into private.notify(id) values (1);

create function private.daily_summary(d date) returns text language sql stable security definer set search_path = '' as $$
  with o as (
    select x.total_lak,
      (select coalesce(sum(i.qty * c.cost_lak), 0) from public.order_items i join public.order_item_costs c on c.item_id = i.id where i.order_id = x.id) cogs
    from public.orders x where x.pay_status = 'paid' and x.status <> 'cancelled'
      and x.paid_at >= (d::timestamp at time zone 'Asia/Vientiane') and x.paid_at < ((d + 1)::timestamp at time zone 'Asia/Vientiane')
  ), s as (select coalesce(sum(total_lak), 0) sales, coalesce(sum(cogs), 0) cogs, count(*) n from o),
  e as (select coalesce(sum(amount_lak), 0) exp from public.expenses where spent_on = d),
  w as (select coalesce(sum(total_lak), 0) cod from public.orders where pay_status = 'collected' and status <> 'cancelled')
  select 'LERD BOR LA สรุปวันที่ ' || to_char(d, 'DD/MM/YYYY')
    || chr(10) || 'ยอดขายที่รับเงินแล้ว ' || to_char(s.sales, 'FM999,999,999,990') || ' กีบ (' || s.n || ' บิล)'
    || chr(10) || 'ต้นทุนสินค้า ' || to_char(s.cogs, 'FM999,999,999,990') || ' กีบ'
    || chr(10) || 'รายจ่าย ' || to_char(e.exp, 'FM999,999,999,990') || ' กีบ'
    || chr(10) || 'รายรับสุทธิ ' || to_char(s.sales - s.cogs - e.exp, 'FM999,999,999,990') || ' กีบ'
    || chr(10) || 'เงิน COD รอบริษัทขนส่งโอน ' || to_char(w.cod, 'FM999,999,999,990') || ' กีบ'
  from s, e, w
$$;

create function private.send_line(msg text) returns bigint language plpgsql security definer set search_path = '' as $$
declare n private.notify; r bigint;
begin
  select * into n from private.notify where id = 1;
  if n.token = '' or n.line_user = '' then raise exception 'notify_not_set'; end if;
  r := net.http_post(url := 'https://api.line.me/v2/bot/message/push',
    body := jsonb_build_object('to', n.line_user, 'messages', jsonb_build_array(jsonb_build_object('type', 'text', 'text', msg))),
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || n.token));
  update private.notify set last_request = r where id = 1;
  return r;
end $$;

-- เรียกทุกชั่วโมงจาก pg_cron ส่งวันละครั้งเมื่อถึงเวลาที่ตั้งไว้
create function private.notify_tick() returns void language plpgsql security definer set search_path = '' as $$
declare n private.notify; t timestamp := now() at time zone 'Asia/Vientiane';
begin
  select * into n from private.notify where id = 1 for update;
  if not n.enabled or extract(hour from t) <> n.hour or n.last_sent = t::date then return; end if;
  perform private.send_line(private.daily_summary(t::date));
  update private.notify set last_sent = t::date where id = 1;
end $$;
revoke all on function private.daily_summary(date), private.send_line(text), private.notify_tick() from public, anon, authenticated;

-- โทเคนเขียนได้อย่างเดียว ไม่มีฟังก์ชันไหนส่งกลับออกมา
create function public.get_notify() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare n private.notify; code int;
begin
  perform private.need('owner');
  select * into n from private.notify where id = 1;
  select status_code into code from net._http_response where id = n.last_request;
  return jsonb_build_object('has_token', n.token <> '', 'line_user', n.line_user, 'hour', n.hour, 'enabled', n.enabled, 'last_sent', n.last_sent, 'last_code', code);
end $$;
create function public.set_notify(p_token text, p_user text, p_hour int, p_enabled boolean) returns void language plpgsql security definer set search_path = '' as $$
declare tk text := trim(coalesce(p_token, '')); u text := trim(coalesce(p_user, ''));
begin
  perform private.need('owner');
  if coalesce(p_hour, -1) not between 0 and 23 or (u <> '' and u !~ '^U[0-9a-f]{32}$') or length(tk) > 400 then raise exception 'bad_input'; end if;
  update private.notify set token = case when tk = '' then token else tk end, line_user = u, hour = p_hour, enabled = coalesce(p_enabled, false) where id = 1;
end $$;
create function public.test_notify() returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need('owner');
  perform private.send_line(private.daily_summary((now() at time zone 'Asia/Vientiane')::date));
end $$;
revoke all on function public.get_notify(), public.set_notify(text,text,int,boolean), public.test_notify() from public, anon, authenticated;
grant execute on function public.get_notify(), public.set_notify(text,text,int,boolean), public.test_notify() to authenticated;
