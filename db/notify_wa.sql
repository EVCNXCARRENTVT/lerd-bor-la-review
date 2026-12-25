-- ส่งสรุปรายวันเข้า WhatsApp ผ่าน CallMeBot ได้ (รันต่อจาก notify.sql)
alter table private.notify add column channel text not null default 'whatsapp' check (channel in ('whatsapp','line'));
update private.notify set channel = 'line' where token <> '';

create or replace function private.send_line(msg text) returns bigint language plpgsql security definer set search_path = '' as $$
declare n private.notify; r bigint;
begin
  select * into n from private.notify where id = 1;
  if n.token = '' or n.line_user = '' then raise exception 'notify_not_set'; end if;
  if n.channel = 'whatsapp' then
    r := net.http_get(url := 'https://api.callmebot.com/whatsapp.php',
      params := jsonb_build_object('phone', n.line_user, 'text', msg, 'apikey', n.token));
  else
    r := net.http_post(url := 'https://api.line.me/v2/bot/message/push',
      body := jsonb_build_object('to', n.line_user, 'messages', jsonb_build_array(jsonb_build_object('type', 'text', 'text', msg))),
      headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || n.token));
  end if;
  update private.notify set last_request = r where id = 1;
  return r;
end $$;

create or replace function public.get_notify() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare n private.notify; code int;
begin
  perform private.need('owner');
  select * into n from private.notify where id = 1;
  select status_code into code from net._http_response where id = n.last_request;
  return jsonb_build_object('channel', n.channel, 'has_token', n.token <> '', 'line_user', n.line_user, 'hour', n.hour, 'enabled', n.enabled, 'last_sent', n.last_sent, 'last_code', code);
end $$;

drop function public.set_notify(text,text,int,boolean);
create function public.set_notify(p_channel text, p_token text, p_user text, p_hour int, p_enabled boolean) returns void language plpgsql security definer set search_path = '' as $$
declare tk text := trim(coalesce(p_token, '')); u text := trim(coalesce(p_user, ''));
begin
  perform private.need('owner');
  if p_channel = 'whatsapp' then u := regexp_replace(u, '[ ()-]', '', 'g'); end if;
  if coalesce(p_channel, '') not in ('whatsapp','line') or coalesce(p_hour, -1) not between 0 and 23 or length(tk) > 400
     or (u <> '' and u !~ case p_channel when 'line' then '^U[0-9a-f]{32}$' else '^\+[1-9][0-9]{7,14}$' end) then raise exception 'bad_input'; end if;
  -- เปลี่ยนช่องทางแล้วคีย์เดิมใช้ไม่ได้
  update private.notify set token = case when tk <> '' then tk when channel = p_channel then token else '' end,
    channel = p_channel, line_user = u, hour = p_hour, enabled = coalesce(p_enabled, false), last_request = null where id = 1;
end $$;
revoke all on function public.set_notify(text,text,text,int,boolean) from public, anon, authenticated;
grant execute on function public.set_notify(text,text,text,int,boolean) to authenticated;
