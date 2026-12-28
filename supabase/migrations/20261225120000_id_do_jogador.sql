-- Mod 475 — ID do jogador: nove algarismos, sorteado pelo servidor (não em ordem, para ninguém contar nem adivinhar contas).
alter table jogo.perfil add column numero integer unique check (numero between 100000000 and 999999999);

create function jogo.da_numero() returns trigger
language plpgsql volatile set search_path = '' as $$
begin
  new.numero := null; -- quem escolhe é sempre o servidor
  for i in 1..20 loop
    new.numero := 100000000 + (('x' || substr(md5(gen_random_uuid()::text), 1, 8))::bit(32)::bigint % 900000000)::integer;
    exit when not exists (select 1 from jogo.perfil where numero = new.numero);
  end loop;
  return new;
end $$;
revoke all on function jogo.da_numero() from public, anon, authenticated;
create trigger perfil_numero before insert on jogo.perfil for each row execute function jogo.da_numero();

-- O número nunca muda depois de dado.
create function jogo.numero_fixo() returns trigger
language plpgsql volatile set search_path = '' as $$
begin
  if old.numero is not null and new.numero is distinct from old.numero then raise exception 'o ID do jogador não muda'; end if;
  return new;
end $$;
revoke all on function jogo.numero_fixo() from public, anon, authenticated;
create trigger perfil_numero_fixo before update on jogo.perfil for each row execute function jogo.numero_fixo();

update jogo.perfil set numero = 100000000 + (('x' || substr(md5(gen_random_uuid()::text), 1, 8))::bit(32)::bigint % 900000000)::integer where numero is null;
alter table jogo.perfil alter column numero set not null;

create or replace function public.minha_conta() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := jogo.quem(); p record;
begin
  select numero, papel = 'adm' and not bloqueado as adm into p from jogo.perfil where user_id = v_id;
  return jsonb_build_object('adm', coalesce(p.adm, false), 'numero', p.numero::text);
end $$;
