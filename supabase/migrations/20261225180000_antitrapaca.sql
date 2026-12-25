-- Mod 476 — antitrapaça com suspensão que cresce: 1 dia, 1 semana, 1 mês, 3 meses, 6 meses, 1 ano.
-- A trapaça já é recusada pelas regras do save; a suspensão vem por cima. Por isso, na dúvida, ninguém é suspenso.
-- Contra punir inocente:
--  (1) save velho, dois aparelhos, falta de rede, relógio, estatística perdida e item novo do jogo NUNCA contam;
--  (2) "prova" é só o que o jogo não faz em hipótese alguma (chamar uma função isca à mão);
--  (3) "indício" sozinho não pune: precisa de 3 tipos independentes, em momentos separados, na mesma semana;
--  (4) o mesmo save ruim repetido vale uma vez só, para sempre;
--  (5) disjuntor: se várias contas caem na mesma regra no mesmo dia, o defeito é nosso: a regra desliga e as suspensões dela caem;
--  (6) erro dentro do detector não pune nem atrapalha o save;
--  (7) o progresso nunca é apagado, o jogador vê o motivo e o prazo e pode contestar; perdoada, não conta para a próxima.
create table jogo.regra (
  motivo text primary key, tipo text not null check (tipo in ('prova','indicio')), ativa boolean not null default true,
  contas_min int not null, porcento int not null, desligada_em timestamptz
);
insert into jogo.regra (motivo, tipo, contas_min, porcento) values
  ('funcao_isca', 'prova', 10, 20), ('valores', 'indicio', 3, 5), ('item', 'indicio', 3, 5), ('compras', 'indicio', 3, 5), ('bispo', 'indicio', 3, 5), ('campo', 'indicio', 3, 5);

create table jogo.suspensao (
  id bigint generated always as identity primary key, user_id uuid not null references auth.users(id) on delete cascade,
  nivel int not null check (nivel >= 1), motivo text not null, inicio timestamptz not null default now(), fim timestamptz not null,
  contestacao text, contestada_em timestamptz, anulada_em timestamptz, anulada_por text
);
create index suspensao_user_idx on jogo.suspensao (user_id, fim desc);
create table jogo.indicio (
  id bigint generated always as identity primary key, user_id uuid not null references auth.users(id) on delete cascade,
  motivo text not null references jogo.regra(motivo), marca text not null, detalhe text, quando timestamptz not null default now(),
  suspensao_id bigint references jogo.suspensao(id) on delete set null, unique (user_id, motivo, marca)
);
create index indicio_motivo_idx on jogo.indicio (motivo, quando desc);
create index indicio_suspensao_idx on jogo.indicio (suspensao_id);
alter table jogo.regra enable row level security; alter table jogo.suspensao enable row level security; alter table jogo.indicio enable row level security;
revoke all on jogo.regra, jogo.suspensao, jogo.indicio from public, anon, authenticated;

create function jogo.duracao(p_nivel int) returns interval
language sql immutable set search_path = '' as $$
  select make_interval(days => (array[1, 7, 30, 90, 180, 365])[least(greatest(p_nivel, 1), 6)])
$$;

-- Suspensão valendo agora, no formato que o jogo mostra; null se não houver.
create function jogo.suspensa(p_user uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', id, 'nivel', nivel, 'motivo', motivo, 'ate', fim, 'falta', ceil(extract(epoch from fim - now())), 'contestada', contestada_em is not null)
  from jogo.suspensao where user_id = p_user and anulada_em is null and fim > now() order by fim desc limit 1
$$;

create function jogo.disjuntor(p_motivo text) returns boolean
language plpgsql volatile set search_path = '' as $$
declare g jogo.regra; v_contas int; v_ativas int;
begin
  select * into g from jogo.regra where motivo = p_motivo for update;
  if not g.ativa then return false; end if;
  select count(distinct user_id) into v_contas from jogo.indicio where motivo = p_motivo and quando > now() - interval '1 day';
  select count(*) into v_ativas from jogo.save where atualizado_em > now() - interval '1 day';
  if v_contas < g.contas_min or v_contas * 100 <= g.porcento * v_ativas then return true; end if;
  update jogo.regra set ativa = false, desligada_em = now() where motivo = p_motivo;
  update jogo.suspensao s set anulada_em = now(), anulada_por = 'disjuntor' where s.anulada_em is null and s.inicio > now() - interval '7 days'
    and exists (select 1 from jogo.indicio i where i.suspensao_id = s.id and i.motivo = p_motivo);
  return false;
end $$;

-- Registra uma ocorrência e decide. p_marca igual não conta duas vezes.
create function jogo.aponta(p_user uuid, p_motivo text, p_marca text, p_detalhe text) returns void
language plpgsql volatile set search_path = '' as $$
declare v_tipo text; v_desde timestamptz; v_ult jogo.suspensao; v_n int; v_prim timestamptz; v_fim timestamptz; v_id bigint; v_nivel int; v_motivo text;
begin
  if exists (select 1 from jogo.perfil where user_id = p_user and papel = 'adm') or jogo.suspensa(p_user) is not null then return; end if;
  insert into jogo.indicio (user_id, motivo, marca, detalhe) values (p_user, p_motivo, md5(p_marca), left(p_detalhe, 200)) on conflict do nothing;
  if not found or not jogo.disjuntor(p_motivo) then return; end if;
  select tipo into v_tipo from jogo.regra where motivo = p_motivo;
  select * into v_ult from jogo.suspensao where user_id = p_user and anulada_em is null order by fim desc limit 1;
  v_desde := greatest(now() - interval '7 days', coalesce(v_ult.fim, '-infinity'));
  if v_tipo = 'prova' then v_motivo := 'prova';
  else
    select count(distinct i.motivo), min(i.quando), max(i.quando) into v_n, v_prim, v_fim from jogo.indicio i join jogo.regra g on g.motivo = i.motivo
      where i.user_id = p_user and i.suspensao_id is null and i.quando > v_desde and g.ativa and g.tipo = 'indicio';
    if v_n < 3 or v_fim - v_prim < interval '10 minutes' then return; end if;
    v_motivo := 'indicios';
  end if;
  -- um ano sem nada zera a escada
  v_nivel := case when v_ult.fim > now() - interval '365 days' then v_ult.nivel + 1 else 1 end;
  insert into jogo.suspensao (user_id, nivel, motivo, fim) values (p_user, v_nivel, v_motivo, now() + jogo.duracao(v_nivel)) returning id into v_id;
  update jogo.indicio i set suspensao_id = v_id where i.user_id = p_user and i.suspensao_id is null and i.quando > v_desde
    and (v_tipo = 'indicio' or i.motivo = p_motivo);
end $$;

-- Olha um save já julgado pelas regras. Só aponta exagero que nem defeito de conta nem tabela desatualizada explica.
create function jogo.vigia(p_user uuid, p_dados jsonb, a jogo.save, r jsonb) returns void
language plpgsql volatile set search_path = '' as $$
declare d jsonb; v_etapa int; v_nivel int; v_x text; v_n bigint; v_teto bigint;
begin
  if a.user_id is null or p_dados is null or jsonb_typeof(p_dados) <> 'object' or r->>'motivo' in ('devagar', 'formato', 'outro_aparelho') then return; end if;
  d := jogo.limpa(p_dados); v_etapa := (d->>'questStep')::int;
  select string_agg(k, ',' order by k) into v_x from jsonb_object_keys(p_dados) k where k in ('admin', 'isAdmin', 'papel', 'role') and p_dados->k not in ('false'::jsonb, 'null'::jsonb);
  if v_x is not null then perform jogo.aponta(p_user, 'campo', v_x, v_x); end if;
  if (r->>'ok')::boolean then
    if (d->>'coins')::bigint > 10 * (r->>'moedas')::bigint + 5000 or (d->>'xp')::bigint > 10 * (r->>'xp')::bigint + 10000 then
      perform jogo.aponta(p_user, 'valores', (d->>'coins') || '/' || (d->>'xp'), (d->>'coins') || ' moedas, ' || (d->>'xp') || ' xp na etapa ' || v_etapa);
    end if;
  elsif r->>'motivo' = 'item_proibido' then
    select string_agg(i.id, ',' order by i.id) into v_x from jogo.item i where d->'owned' ? i.id and not a.dados->'owned' ? i.id and i.etapa >= v_etapa + 5;
    if v_x is not null then perform jogo.aponta(p_user, 'item', v_x, v_x || ' na etapa ' || v_etapa); end if;
  elsif r->>'motivo' = 'nivel_baixo' then
    select max(nivel) into v_nivel from jogo.nivel where xp <= (d->>'xp')::bigint;
    select string_agg(i.id, ',' order by i.id) into v_x from jogo.item i where d->'owned' ? i.id and not a.dados->'owned' ? i.id and i.nivel >= v_nivel + 4;
    if v_x is not null then perform jogo.aponta(p_user, 'compras', v_x, v_x || ' no nível ' || v_nivel); end if;
  elsif r->>'motivo' = 'gastou_demais' then
    select coalesce(sum(custo), 0), coalesce(string_agg(id, ',' order by id), '') into v_n, v_x from jogo.item where d->'owned' ? id;
    select moedas + 2 * (a.tempo_ativo + 600) / 60 + 70 * (a.tempo_fim + 600) / 60 into v_teto from jogo.etapa where etapa = v_etapa;
    if v_n > 3 * v_teto + 300 then perform jogo.aponta(p_user, 'compras', v_x, v_n || ' gastos, teto ' || v_teto); end if;
  elsif r->>'motivo' = 'bispo_falso' then
    v_n := (v_etapa >= 7)::int + (v_etapa >= 13)::int + (v_etapa >= 19)::int + (v_etapa >= 23)::int;
    if (d->>'bishopsDefeated')::int >= v_n + 2 then perform jogo.aponta(p_user, 'bispo', d->>'bishopsDefeated', (d->>'bishopsDefeated') || ' Bispos na etapa ' || v_etapa); end if;
  end if;
exception when others then
  raise warning 'antitrapaça: % (ninguém foi punido)', sqlerrm;
end $$;

-- As funções antigas continuam iguais, por dentro; por fora ficam as que olham a suspensão primeiro.
alter function public.carregar_save() set schema jogo; alter function jogo.carregar_save() rename to carregar_base;
alter function public.salvar_save(jsonb, jsonb, bigint) set schema jogo; alter function jogo.salvar_save(jsonb, jsonb, bigint) rename to salvar_base;
alter function public.recomecar_save(bigint) set schema jogo; alter function jogo.recomecar_save(bigint) rename to recomecar_base;

create function public.carregar_save() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := jogo.quem(); s jsonb := jogo.suspensa(v_id);
begin
  if s is not null then return jsonb_build_object('ok', false, 'motivo', 'suspensa', 'suspensao', s); end if;
  return jogo.carregar_base();
end $$;

create function public.salvar_save(p_dados jsonb, p_extras jsonb, p_revisao bigint) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := jogo.quem(); s jsonb := jogo.suspensa(v_id); a jogo.save; r jsonb;
begin
  if s is not null then return jsonb_build_object('ok', false, 'motivo', 'suspensa', 'suspensao', s); end if;
  perform pg_advisory_xact_lock(hashtextextended(v_id::text, 474));
  select * into a from jogo.save where user_id = v_id;
  r := jogo.salvar_base(p_dados, p_extras, p_revisao);
  perform jogo.vigia(v_id, p_dados, a, r);
  s := jogo.suspensa(v_id);
  return case when s is null then r else r || jsonb_build_object('suspensao', s) end;
end $$;

create function public.recomecar_save(p_revisao bigint) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := jogo.quem(); s jsonb := jogo.suspensa(v_id);
begin
  if s is not null then return jsonb_build_object('ok', false, 'motivo', 'suspensa', 'suspensao', s); end if;
  return jogo.recomecar_base(p_revisao);
end $$;

create or replace function public.minha_conta() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := jogo.quem(); p record;
begin
  select numero, papel = 'adm' and not bloqueado as adm into p from jogo.perfil where user_id = v_id;
  return jsonb_build_object('adm', coalesce(p.adm, false), 'numero', p.numero::text, 'suspensao', jogo.suspensa(v_id));
end $$;

-- Iscas: o jogo nunca chama estas duas. Quem chama escreveu o pedido à mão, com a própria conta.
create function public.dar_moedas(quantidade int) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := jogo.quem();
begin
  perform pg_advisory_xact_lock(hashtextextended(v_id::text, 474));
  perform jogo.aponta(v_id, 'funcao_isca', 'moedas ' || clock_timestamp(), 'dar_moedas');
  return jsonb_build_object('ok', false, 'motivo', 'suspensa', 'suspensao', jogo.suspensa(v_id));
end $$;
create function public.virar_adm() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := jogo.quem();
begin
  perform pg_advisory_xact_lock(hashtextextended(v_id::text, 474));
  perform jogo.aponta(v_id, 'funcao_isca', 'adm ' || clock_timestamp(), 'virar_adm');
  return jsonb_build_object('ok', false, 'motivo', 'suspensa', 'suspensao', jogo.suspensa(v_id));
end $$;

create function public.contestar_suspensao(p_texto text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := jogo.quem(); v_t text := btrim(regexp_replace(left(coalesce(p_texto, ''), 600), '[[:cntrl:]]+', ' ', 'g'));
begin
  if not jogo.conta_ritmo('contesta:' || v_id, 3600, 10) then return jsonb_build_object('ok', false, 'motivo', 'devagar'); end if;
  if length(v_t) < 10 then return jsonb_build_object('ok', false, 'motivo', 'texto_curto'); end if;
  update jogo.suspensao set contestacao = v_t, contestada_em = now() where user_id = v_id and anulada_em is null and fim > now() and contestada_em is null;
  return jsonb_build_object('ok', found, 'motivo', case when found then null else 'ja_contestada' end, 'suspensao', jogo.suspensa(v_id));
end $$;

create function jogo.exige_adm() returns uuid
language plpgsql volatile set search_path = '' as $$
declare v_id uuid := jogo.quem();
begin
  if not exists (select 1 from jogo.perfil where user_id = v_id and papel = 'adm' and not bloqueado) then raise insufficient_privilege using message = 'só o administrador'; end if;
  return v_id;
end $$;

-- Lista para o criador: contestadas primeiro. Sem e-mail, só o ID do jogador.
create function public.adm_suspensoes() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform jogo.exige_adm();
  return jsonb_build_object('ok', true,
    'desligadas', (select coalesce(jsonb_agg(motivo), '[]'::jsonb) from jogo.regra where not ativa),
    'lista', (select coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) from (
      select s.id, p.numero::text as numero, s.nivel, s.fim as ate, s.contestacao,
        (select string_agg(i.motivo || ': ' || coalesce(i.detalhe, ''), ' · ' order by i.quando) from jogo.indicio i where i.suspensao_id = s.id) as provas
      from jogo.suspensao s join jogo.perfil p on p.user_id = s.user_id where s.anulada_em is null and s.fim > now()
      order by s.contestada_em is null, s.inicio desc limit 50) q));
end $$;
create function public.adm_perdoa(p_id bigint) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform jogo.exige_adm();
  update jogo.suspensao set anulada_em = now(), anulada_por = 'criador' where id = p_id and anulada_em is null;
  return jsonb_build_object('ok', found);
end $$;

revoke all on all functions in schema jogo from public, anon, authenticated;
revoke all on function public.carregar_save(), public.salvar_save(jsonb, jsonb, bigint), public.recomecar_save(bigint), public.dar_moedas(int), public.virar_adm(), public.contestar_suspensao(text), public.adm_suspensoes(), public.adm_perdoa(bigint) from public, anon, authenticated;
grant execute on function public.carregar_save(), public.salvar_save(jsonb, jsonb, bigint), public.recomecar_save(bigint), public.dar_moedas(int), public.virar_adm(), public.contestar_suspensao(text), public.adm_suspensoes(), public.adm_perdoa(bigint) to authenticated;
notify pgrst, 'reload schema';
