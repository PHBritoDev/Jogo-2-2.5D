-- Mod 474 — o contador de pedidos sai do esquema público: a API ainda o usa por dentro, mas ninguém consegue chamá-lo.
create schema porta;
revoke all on schema porta from public;
grant usage on schema porta to anon, authenticated, service_role;
create function porta.antes_do_pedido() returns void
language plpgsql volatile security definer set search_path = '' as $$
declare h jsonb; v_ip text;
begin
  if coalesce(current_setting('request.method', true), 'GET') in ('GET', 'HEAD', 'OPTIONS') then return; end if;
  h := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  v_ip := coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), 'sem-ip');
  if not jogo.conta_ritmo('ip:' || v_ip, 300, 240) then
    raise sqlstate 'PGRST' using message = '{"code":"429","message":"Muitos pedidos. Espere um pouco."}', detail = '{"status":429,"headers":{}}';
  end if;
end $$;
revoke all on function porta.antes_do_pedido() from public;
grant execute on function porta.antes_do_pedido() to anon, authenticated, service_role;
alter role authenticator set pgrst.db_pre_request = 'porta.antes_do_pedido';
notify pgrst, 'reload config';
drop function public.antes_do_pedido();
notify pgrst, 'reload schema';
