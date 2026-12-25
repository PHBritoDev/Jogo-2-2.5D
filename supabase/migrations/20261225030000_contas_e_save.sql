-- Mod 474 — contas, save na nuvem e conferência no servidor.
-- Ideia: o navegador nunca escreve em tabela. Ele só chama 5 funções, e cada uma confere quem chama e o que pede.
-- Camadas: (1) nada público por padrão; (2) esquema "jogo" fora da API; (3) RLS ligada sem nenhuma política (nega tudo);
-- (4) funções com dono, caminho de busca vazio e permissão só para quem entrou na conta; (5) regras do jogo conferidas aqui;
-- (6) limite de pedidos por conta e por endereço; (7) recusas registradas.

-- (1) o padrão do Supabase libera tabela e função novas para todo mundo; aqui o padrão passa a ser fechado
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated, service_role;
alter default privileges for role postgres revoke execute on functions from public;

-- (2)
create schema jogo;
revoke all on schema jogo from public, anon, authenticated;

create table jogo.item (id text primary key, custo int not null check (custo >= 0), nivel int not null, etapa int not null, requer text references jogo.item(id) deferrable initially deferred);
create table jogo.etapa (etapa int primary key, moedas int not null, xp int not null, segundos int not null);
create table jogo.conquista (id text primary key, premio int not null, meta int not null, contador text not null);
create table jogo.nivel (nivel int primary key, xp int not null);

create table jogo.perfil (
  user_id uuid primary key references auth.users(id) on delete cascade,
  papel text not null default 'jogador' check (papel in ('jogador','adm')),
  bloqueado boolean not null default false,
  criado_em timestamptz not null default now()
);
create table jogo.save (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revisao bigint not null default 1,
  etapa int not null, moedas int not null, xp int not null,
  dados jsonb not null, extras jsonb not null default '{}'::jsonb,
  tempo_ativo int not null default 0,          -- segundos contados pelo relógio do servidor
  tempo_fim int not null default 0,            -- idem, já nas etapas com luta que se repete
  importado boolean not null default false,    -- começou com um progresso feito antes da conta
  cortes int not null default 0,
  criado_em timestamptz not null default now(), atualizado_em timestamptz not null default now()
);
create table jogo.save_antigo (
  user_id uuid not null references auth.users(id) on delete cascade, revisao bigint not null,
  dados jsonb not null, extras jsonb not null, motivo text not null, guardado_em timestamptz not null default now(),
  primary key (user_id, revisao)
);
create table jogo.recusa (
  id bigint generated always as identity primary key, user_id uuid not null references auth.users(id) on delete cascade,
  motivo text not null, detalhe text, quando timestamptz not null default now()
);
create index recusa_user_idx on jogo.recusa (user_id, quando desc);
create table jogo.ritmo (chave text not null, janela timestamptz not null, n int not null, primary key (chave, janela));
create index ritmo_janela_idx on jogo.ritmo (janela);

-- (3)
do $$ declare t text; begin
  for t in select tablename from pg_catalog.pg_tables where schemaname = 'jogo' loop
    execute format('alter table jogo.%I enable row level security', t);
    execute format('revoke all on jogo.%I from public, anon, authenticated', t);
  end loop;
end $$;

insert into jogo.nivel (nivel, xp) values (1, 0), (2, 60), (3, 150), (4, 280), (5, 450), (6, 680), (7, 980), (8, 1350), (9, 1800), (10, 2350), (11, 3000), (12, 3750), (13, 4600), (14, 5550), (15, 6600);
insert into jogo.item (id, custo, nivel, etapa, requer) values
  ('magic', 20, 2, 4, null),
  ('magic2', 35, 3, 5, null),
  ('magic3', 70, 4, 8, null),
  ('ultimate', 160, 6, 11, null),
  ('magic_plus', 90, 7, 16, 'magic'),
  ('magic2_plus', 120, 8, 16, 'magic2'),
  ('magic3_plus', 160, 9, 21, 'magic3'),
  ('skill_x_rupture', 55, 4, 8, null),
  ('skill_twin_portals', 95, 6, 12, null),
  ('skill_judgment_dragon', 140, 7, 16, null),
  ('skill_storm_eye', 150, 9, 23, null),
  ('aurora', 30, 3, 4, null),
  ('vigilia', 110, 7, 16, null),
  ('quantum', 165, 8, 17, null),
  ('celeste', 220, 6, 27, null),
  ('asas', 0, 1, 25, null);
insert into jogo.etapa (etapa, moedas, xp, segundos) values
  (0, 60, 150, 3),
  (1, 102, 299, 3),
  (2, 139, 419, 8),
  (3, 208, 695, 6),
  (4, 260, 876, 10),
  (5, 314, 1098, 7),
  (6, 365, 1253, 6),
  (7, 443, 1529, 8),
  (8, 470, 1589, 28),
  (9, 512, 1789, 3),
  (10, 539, 1849, 5),
  (11, 584, 2017, 3),
  (12, 735, 2644, 6),
  (13, 840, 3055, 20),
  (14, 867, 3115, 29),
  (15, 940, 3456, 3),
  (16, 967, 3516, 11),
  (17, 1150, 4176, 3),
  (18, 1176, 4236, 20),
  (19, 1307, 4728, 3),
  (20, 1334, 4788, 32),
  (21, 1365, 4970, 3),
  (22, 1721, 6407, 6),
  (23, 1851, 7007, 39),
  (24, 1851, 7067, 31),
  (25, 2166, 7996, 3),
  (26, 2166, 8056, 34),
  (27, 2181, 8257, 3),
  (28, 2181, 8317, 8),
  (29, 2506, 9457, 28),
  (30, 2506, 9517, 36),
  (31, 2506, 9577, 3),
  (32, 2506, 9637, 3),
  (33, 2896, 10912, 3),
  (34, 2896, 10972, 18),
  (35, 2896, 11032, 3);
insert into jogo.conquista (id, premio, meta, contador) values
  ('primeiro-golpe', 6, 1, 'kills'),
  ('libertador', 10, 1, 'rescues'),
  ('defesa-perfeita', 8, 1, 'perfectBlocks'),
  ('intocavel', 12, 1, 'flawless'),
  ('explorador', 10, 5, 'places'),
  ('ruina', 6, 1, 'ruins'),
  ('cacador', 15, 6, 'kills'),
  ('purificacao', 25, 1, 'bishops'),
  ('dunas', 40, 3, 'worms');

-- ---------------------------------------------------------------- ajudantes
create function jogo.conta_ritmo(p_chave text, p_segundos int, p_max int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_jan timestamptz := to_timestamp(floor(extract(epoch from clock_timestamp()) / p_segundos) * p_segundos); v_n int;
begin
  insert into jogo.ritmo as r (chave, janela, n) values (left(p_chave, 120), v_jan, 1)
    on conflict (chave, janela) do update set n = r.n + 1 returning n into v_n;
  if v_n = 1 and random() < .02 then delete from jogo.ritmo where janela < now() - interval '1 day'; end if;
  return v_n <= p_max;
end $$;

-- Número inteiro dentro de [min, max]; o que não for número vira o mínimo.
create function jogo.inteiro(p jsonb, p_min bigint, p_max bigint) returns bigint
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p) = 'number' then greatest(p_min, least(p_max, trunc((p #>> '{}')::numeric)))::bigint else p_min end
$$;

-- Lista de textos curtos sem repetição, só com o formato de identificador do jogo.
create function jogo.lista(p jsonb, p_max int) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(v order by v), '[]'::jsonb) from (
    select distinct e #>> '{}' as v from jsonb_array_elements(case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end) e
    where jsonb_typeof(e) = 'string' and e #>> '{}' ~ '^[a-z0-9:_-]{1,64}$' order by 1 limit p_max) q
$$;

create function jogo.lista_num(p jsonb, p_min int, p_max int) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(v order by v), '[]'::jsonb) from (
    select distinct jogo.inteiro(e, p_min, p_max) as v from jsonb_array_elements(case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end) e
    where jsonb_typeof(e) = 'number' order by 1 limit 32) q
$$;

-- Remonta o progresso só com os campos conhecidos, cada um no seu tipo. Campo estranho é jogado fora.
create function jogo.limpa(p jsonb) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare v_nome text; v_out jsonb; k text; v_stats jsonb := '{}'::jsonb;
begin
  v_nome := coalesce(p->>'playerName', '');
  if v_nome !~ '^[[:alpha:]][[:alpha:] ''.-]{1,15}$' then v_nome := ''; end if;
  foreach k in array array['kills','rescues','perfectBlocks','flawless','places','ruins','bishops','worms'] loop
    v_stats := v_stats || jsonb_build_object(k, jogo.inteiro(p->'stats'->k, 0, 1000000));
  end loop;
  v_out := jsonb_build_object(
    'version', 6, 'act1Rev', jogo.inteiro(p->'act1Rev', 1, 99), 'playerName', v_nome, 'stats', v_stats,
    'questStep', jogo.inteiro(p->'questStep', 0, 35), 'coins', jogo.inteiro(p->'coins', 0, 1000000), 'xp', jogo.inteiro(p->'xp', 0, 1000000),
    'act1Sub', jogo.inteiro(p->'act1Sub', 0, 9), 'sakuraRest', jogo.inteiro(coalesce(p->'sakuraRest', '-1'::jsonb), -1, 62),
    'journeyEnemyIndex', jogo.inteiro(p->'journeyEnemyIndex', 0, 99), 'mountainIndex', jogo.inteiro(p->'mountainIndex', 0, 99),
    'bishopsDefeated', jogo.inteiro(p->'bishopsDefeated', 0, 4), 'lateFoundStep', jogo.inteiro(p->'lateFoundStep', 0, 35),
    'lateFightIndex', jogo.inteiro(p->'lateFightIndex', 0, 5), 'gauntletIndex', jogo.inteiro(p->'gauntletIndex', 0, 4),
    'playSeconds', jogo.inteiro(p->'playSeconds', 0, 100000000), 'updatedAt', jogo.inteiro(p->'updatedAt', 0, 9999999999999),
    'ledgersFound', jogo.lista_num(p->'ledgersFound', 0, 2), 'lateFound', jogo.lista_num(p->'lateFound', 0, 7),
    'owned', jogo.lista(p->'owned', 40), 'announced', jogo.lista(p->'announced', 64), 'shopSeen', jogo.lista(p->'shopSeen', 64),
    'bestiary', jogo.lista(p->'bestiary', 64), 'bestiaryRewarded', jogo.lista(p->'bestiaryRewarded', 64),
    'achievementsClaimed', jogo.lista(p->'achievementsClaimed', 64), 'sideRewardClaims', jogo.lista(p->'sideRewardClaims', 32));
  v_out := v_out || jsonb_build_object(
    'sword', case when p->>'sword' in ('aurora','vigilia','quantum','celeste') and v_out->'owned' ? (p->>'sword') then p->>'sword' else 'prota' end,
    'lateBossClaimed', jsonb_build_object('zarkhael', coalesce(p->'lateBossClaimed'->'zarkhael' = 'true'::jsonb, false), 'veraxion', coalesce(p->'lateBossClaimed'->'veraxion' = 'true'::jsonb, false)));
  if jsonb_typeof(p->'loadout') = 'array' and pg_column_size(p->'loadout') < 400 then
    v_out := v_out || jsonb_build_object('loadout', (select coalesce(jsonb_agg(case when jsonb_typeof(e) = 'string' and e #>> '{}' ~ '^[a-z0-9_]{1,32}$' then e else 'null'::jsonb end), '[]'::jsonb) from (select e from jsonb_array_elements(p->'loadout') e limit 4) q));
  end if;
  foreach k in array array['captorsTaunted','childrenFreed','awakeningSeen','actCardSeen','wardenTaunted','wardenDefeated','portalOpened','portalRewardClaimed','vhazraelRewardClaimed','shopVisited','vorgazhekRewardClaimed','finaleClaimed','coatOwned','coatOn','zarkhaelClaimed','scrollOwned','veraxionClaimed'] loop
    v_out := v_out || jsonb_build_object(k, coalesce(p->k = 'true'::jsonb, false));
  end loop;
  return v_out;
end $$;

-- Lembranças de mundo (mapa, baús vistos, clima…): só chaves conhecidas, texto, com tamanho contado.
create function jogo.limpa_extras(p jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) from (
    select key, value from jsonb_each(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end)
    where key ~ '^(seven-sins-3d-(map-v6|side|coliseum|road|brasa-v1|gelo-v1|cartas-v1|via-v1|rio-v1|lugar-v1|clock|clima|posto-vigia|memorial-torre|prologo-ceu|cenas-vistas|mirante-posto|oratorio-limpo|lira-trail|village-talk|secret-ruin|guide-wings|relicario-ato3-[a-z0-9_-]{1,40}|caverna-reliquia-[a-z0-9_-]{1,40}|deserto-[a-z0-9_-]{1,40})|seven-sins-(hearts|galaxies))$'
      and jsonb_typeof(value) = 'string' and octet_length(value #>> '{}') <= 24576
    order by key limit 90) q
$$;

create function jogo.recusar(p_user uuid, p_motivo text, p_detalhe text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  insert into jogo.recusa (user_id, motivo, detalhe) values (p_user, left(p_motivo, 60), left(p_detalhe, 200));
  delete from jogo.recusa where user_id = p_user and id not in (select id from jogo.recusa where user_id = p_user order by id desc limit 50);
  return jsonb_build_object('ok', false, 'motivo', p_motivo);
end $$;

-- Quem está chamando: conta de verdade, confirmada e não bloqueada. Cria o perfil na primeira vez, sempre como jogador.
create function jogo.quem() returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := auth.uid(); v_bloq boolean;
begin
  if v_id is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then raise insufficient_privilege using message = 'entre na sua conta'; end if;
  insert into jogo.perfil (user_id) values (v_id) on conflict (user_id) do nothing;
  select bloqueado into v_bloq from jogo.perfil where user_id = v_id;
  if v_bloq then raise insufficient_privilege using message = 'conta bloqueada'; end if;
  return v_id;
end $$;

create function jogo.resposta(s jogo.save) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object('revisao', s.revisao, 'dados', s.dados, 'extras', s.extras, 'atualizado_em', s.atualizado_em)
$$;

-- ---------------------------------------------------------------- o que o jogo pode chamar
create function public.carregar_save() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := jogo.quem(); s jogo.save;
begin
  if not jogo.conta_ritmo('le:' || v_id, 60, 20) then return jsonb_build_object('ok', false, 'motivo', 'devagar'); end if;
  select * into s from jogo.save where user_id = v_id;
  if not found then return jsonb_build_object('ok', true, 'save', null); end if;
  return jsonb_build_object('ok', true, 'save', jogo.resposta(s));
end $$;

create function public.salvar_save(p_dados jsonb, p_extras jsonb, p_revisao bigint) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_id uuid := jogo.quem(); a jogo.save; tem boolean; d jsonb; x jsonb;
  v_etapa int; v_nivel int; v_moedas bigint; v_xp bigint; v_gasto bigint; v_teto_m bigint; v_teto_x bigint; v_dt int; v_min int;
  v_ativo int := 0; v_fim int := 0; v_cortes int := 0; v_ruim text; v_imp boolean := false;
begin
  if not jogo.conta_ritmo('grava:' || v_id, 60, 12) or not jogo.conta_ritmo('gravah:' || v_id, 3600, 300) then return jsonb_build_object('ok', false, 'motivo', 'devagar'); end if;
  if p_dados is null or jsonb_typeof(p_dados) <> 'object' or octet_length(p_dados::text) > 32768 or octet_length(coalesce(p_extras, '{}'::jsonb)::text) > 262144 then
    return jogo.recusar(v_id, 'formato', 'tamanho ou tipo');
  end if;
  perform pg_advisory_xact_lock(hashtextextended(v_id::text, 474));
  select * into a from jogo.save where user_id = v_id for update; tem := found;
  if tem and p_revisao is distinct from a.revisao then
    return jsonb_build_object('ok', false, 'motivo', 'outro_aparelho', 'save', jogo.resposta(a));
  end if;
  begin d := jogo.limpa(p_dados); x := jogo.limpa_extras(p_extras);
  exception when others then return jogo.recusar(v_id, 'formato', sqlerrm); end;

  v_etapa := (d->>'questStep')::int; v_moedas := (d->>'coins')::bigint; v_xp := (d->>'xp')::bigint;
  if tem then
    v_dt := least(86400, greatest(0, extract(epoch from now() - a.atualizado_em)))::int;
    v_ativo := a.tempo_ativo + least(v_dt, 600); v_fim := a.tempo_fim + case when a.etapa >= 25 then least(v_dt, 600) else 0 end;
    v_cortes := a.cortes; v_imp := a.importado;
    if v_etapa < a.etapa then return jogo.recusar(v_id, 'etapa_volta', a.etapa || '>' || v_etapa); end if;
    -- não dá para atravessar a história mais depressa do que um jogador perfeito
    select coalesce(sum(segundos), 0) into v_min from jogo.etapa where etapa > a.etapa and etapa <= v_etapa;
    if v_dt < v_min then return jogo.recusar(v_id, 'etapa_depressa', a.etapa || '>' || v_etapa || ' em ' || v_dt || 's'); end if;
    if exists (select 1 from jsonb_array_elements_text(a.dados->'owned') o where not d->'owned' ? o) then return jogo.recusar(v_id, 'item_sumiu', null); end if;
    if (d->'stats'->>'kills')::int > (a.dados->'stats'->>'kills')::int + 8 + v_dt / 2 then return jogo.recusar(v_id, 'vitorias_demais', null); end if;
    if v_xp < a.xp then return jogo.recusar(v_id, 'xp_volta', null); end if;
  else
    v_imp := v_etapa > 1;
  end if;

  -- o que existe e o que a etapa permite
  select string_agg(o, ',') into v_ruim from jsonb_array_elements_text(d->'owned') o
    left join jogo.item i on i.id = o where i.id is null or i.etapa > v_etapa or (i.requer is not null and not d->'owned' ? i.requer);
  if v_ruim is not null then return jogo.recusar(v_id, 'item_proibido', v_ruim); end if;
  select string_agg(c, ',') into v_ruim from jsonb_array_elements_text(d->'achievementsClaimed') c
    left join jogo.conquista q on q.id = c where q.id is null or coalesce((d->'stats'->>q.contador)::int, 0) < q.meta;
  if v_ruim is not null then return jogo.recusar(v_id, 'conquista_falsa', v_ruim); end if;
  if (d->>'bishopsDefeated')::int > (v_etapa >= 7)::int + (v_etapa >= 13)::int + (v_etapa >= 19)::int + (v_etapa >= 23)::int then return jogo.recusar(v_id, 'bispo_falso', null); end if;
  if (d->>'coatOwned')::boolean and v_etapa < 14 then return jogo.recusar(v_id, 'item_proibido', 'casaco'); end if;

  -- tetos: passou, é cortado
  select moedas + 2 * (v_ativo / 60) + 70 * (v_fim / 60), xp + 8 * (v_ativo / 60) + 170 * (v_fim / 60) into v_teto_m, v_teto_x from jogo.etapa where etapa = v_etapa;
  if v_xp > v_teto_x then v_xp := greatest(v_teto_x, case when tem then a.xp else 0 end); v_cortes := v_cortes + 1; end if;
  select max(nivel) into v_nivel from jogo.nivel where xp <= v_xp;
  select string_agg(i.id, ',') into v_ruim from jogo.item i where d->'owned' ? i.id and i.nivel > v_nivel and not (tem and a.dados->'owned' ? i.id);
  if v_ruim is not null then return jogo.recusar(v_id, 'nivel_baixo', v_ruim); end if;
  select coalesce(sum(custo), 0) + case when (d->>'coatOwned')::boolean then 25 else 0 end into v_gasto from jogo.item i where d->'owned' ? i.id;
  if v_gasto > v_teto_m then return jogo.recusar(v_id, 'gastou_demais', v_gasto || '>' || v_teto_m); end if;
  if v_moedas + v_gasto > v_teto_m then v_moedas := v_teto_m - v_gasto; v_cortes := v_cortes + 1; end if;

  d := d || jsonb_build_object('coins', v_moedas, 'xp', v_xp);
  if tem then
    if a.atualizado_em < now() - interval '15 minutes' or a.etapa < v_etapa then
      insert into jogo.save_antigo (user_id, revisao, dados, extras, motivo) values (v_id, a.revisao, a.dados, a.extras, 'historico') on conflict do nothing;
      delete from jogo.save_antigo where user_id = v_id and revisao not in (select revisao from jogo.save_antigo where user_id = v_id order by revisao desc limit 5);
    end if;
    update jogo.save set revisao = a.revisao + 1, etapa = v_etapa, moedas = v_moedas, xp = v_xp, dados = d, extras = x, tempo_ativo = v_ativo, tempo_fim = v_fim, cortes = v_cortes, atualizado_em = now()
      where user_id = v_id returning * into a;
  else
    insert into jogo.save (user_id, etapa, moedas, xp, dados, extras, importado, cortes) values (v_id, v_etapa, v_moedas, v_xp, d, x, v_imp, v_cortes) returning * into a;
  end if;
  return jsonb_build_object('ok', true, 'revisao', a.revisao, 'moedas', a.moedas, 'xp', a.xp);
end $$;

-- Novo jogo: guarda o atual no histórico e volta ao começo. Depois disso não existe mais importação.
create function public.recomecar_save(p_revisao bigint) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := jogo.quem(); a jogo.save;
begin
  if not jogo.conta_ritmo('zera:' || v_id, 3600, 6) then return jsonb_build_object('ok', false, 'motivo', 'devagar'); end if;
  perform pg_advisory_xact_lock(hashtextextended(v_id::text, 474));
  select * into a from jogo.save where user_id = v_id for update;
  if not found then return jsonb_build_object('ok', true, 'revisao', null); end if;
  if p_revisao is distinct from a.revisao then return jsonb_build_object('ok', false, 'motivo', 'outro_aparelho', 'save', jogo.resposta(a)); end if;
  insert into jogo.save_antigo (user_id, revisao, dados, extras, motivo) values (v_id, a.revisao, a.dados, a.extras, 'recomeco') on conflict do nothing;
  update jogo.save set revisao = a.revisao + 1, etapa = 0, moedas = 0, xp = 0, dados = jogo.limpa('{}'::jsonb), extras = '{}'::jsonb, tempo_ativo = 0, tempo_fim = 0, importado = false, atualizado_em = now()
    where user_id = v_id returning * into a;
  return jsonb_build_object('ok', true, 'revisao', a.revisao);
end $$;

create function public.minha_conta() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := jogo.quem();
begin
  return jsonb_build_object('adm', exists (select 1 from jogo.perfil where user_id = v_id and papel = 'adm' and not bloqueado));
end $$;

-- Apaga a conta e tudo dela. Só com entrada recente (senha digitada há menos de 10 minutos).
create function public.apagar_minha_conta() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := jogo.quem(); v_quando bigint;
begin
  select max(jogo.inteiro(m->'timestamp', 0, 9999999999)) into v_quando from jsonb_array_elements(case when jsonb_typeof(auth.jwt()->'amr') = 'array' then auth.jwt()->'amr' else '[]'::jsonb end) m;
  if v_quando is null or v_quando < extract(epoch from now()) - 600 then return jsonb_build_object('ok', false, 'motivo', 'entre_de_novo'); end if;
  delete from auth.users where id = v_id;
  return jsonb_build_object('ok', true);
end $$;

-- (6) roda antes de todo pedido à API: limite por endereço de rede
create function public.antes_do_pedido() returns void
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

-- (4) ninguém executa nada; depois, só o necessário
revoke all on all functions in schema jogo from public, anon, authenticated;
revoke all on function public.carregar_save(), public.salvar_save(jsonb, jsonb, bigint), public.recomecar_save(bigint), public.minha_conta(), public.apagar_minha_conta(), public.antes_do_pedido() from public, anon, authenticated;
grant execute on function public.carregar_save(), public.salvar_save(jsonb, jsonb, bigint), public.recomecar_save(bigint), public.minha_conta(), public.apagar_minha_conta() to authenticated;
grant execute on function public.antes_do_pedido() to anon, authenticated, service_role;
alter role authenticator set pgrst.db_pre_request = 'public.antes_do_pedido';
notify pgrst, 'reload config';
notify pgrst, 'reload schema';
