-- Mod 502 — moedas na escala nova (gerado por tools/seguranca/monta-migracao.mjs). Aplicar junto com as duas anteriores, antes de publicar.
create or replace function jogo.limpa(p jsonb) returns jsonb
language plpgsql stable set search_path = '' as $$
declare v_nome text; v_out jsonb; k text; v_stats jsonb := '{}'::jsonb; v_frag jsonb; v_luz int; v_e int; v_c bigint;
begin
  v_nome := coalesce(p->>'playerName', '');
  if v_nome !~ '^[[:alpha:]][[:alpha:] ''.-]{1,15}$' then v_nome := ''; end if;
  foreach k in array array['kills','rescues','perfectBlocks','flawless','places','ruins','bishops','worms'] loop
    v_stats := v_stats || jsonb_build_object(k, jogo.inteiro(p->'stats'->k, 0, 1000000));
  end loop;
  v_out := jsonb_build_object(
    'version', 6, 'act1Rev', jogo.inteiro(p->'act1Rev', 1, 99), 'playerName', v_nome, 'stats', v_stats,
    'questStep', jogo.inteiro(p->'questStep', 0, 35), 'coins', jogo.inteiro(p->'coins', 0, 100000000), 'xp', jogo.inteiro(p->'xp', 0, 1000000),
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
  -- Mod 502: moeda da escala antiga vira a nova uma vez só. Rende de 10 vezes para cima, até pagar o que falta comprar.
  if jogo.inteiro(p->'economia', 0, 99) < 2 then
    v_e := (v_out->>'questStep')::int; v_c := least(1000000, (v_out->>'coins')::bigint);
    v_out := v_out || jsonb_build_object('coins', greatest(v_c * 10, least(v_c * case when v_e <= 7 then 10 when v_e <= 20 then 30 when v_e <= 26 then 37 else 64 end,
      (select coalesce(sum(i.custo), 0) from jogo.item i where i.etapa <= v_e and not v_out->'owned' ? i.id))));
  end if;
  v_out := v_out || jsonb_build_object('economia', 2);
  -- Mod 501: quem salvou antes da evolução continua sem o campo, e o jogo entrega o que a história já deu.
  if p ? 'despertar' then
    select coalesce(jsonb_agg(f.id order by f.ordem), '[]'::jsonb) into v_frag from (values ('mata', 1, 2, 1), ('mina', 1, 4, 2), ('guardiao', 1, 5, 3), ('comboio', 2, 9, 4), ('galeria', 2, 12, 5), ('carcereiro', 2, 12, 6), ('porta', 3, 17, 7), ('capataz', 3, 17, 8), ('cofre', 3, 18, 9), ('piso3', 4, 22, 10), ('piso6', 4, 22, 11), ('lider', 4, 22, 12), ('arena1', 5, 25, 13), ('arena2', 5, 25, 14), ('arena3', 5, 25, 15), ('rev1', 6, 28, 16), ('rev2', 6, 28, 17), ('rev4', 6, 28, 18), ('volta1', 7, 31, 19), ('volta2', 7, 31, 20), ('volta3', 7, 32, 21)) f(id, ato, etapa, ordem)
      where jsonb_typeof(p->'fragmentos') = 'array' and p->'fragmentos' ? f.id and f.etapa <= (v_out->>'questStep')::int;
    -- um Despertar para cada ato seguido com os três fragmentos
    select coalesce(min(a) - 1, 7) into v_luz from generate_series(1, 7) a where (select count(*) from (values ('mata', 1, 2, 1), ('mina', 1, 4, 2), ('guardiao', 1, 5, 3), ('comboio', 2, 9, 4), ('galeria', 2, 12, 5), ('carcereiro', 2, 12, 6), ('porta', 3, 17, 7), ('capataz', 3, 17, 8), ('cofre', 3, 18, 9), ('piso3', 4, 22, 10), ('piso6', 4, 22, 11), ('lider', 4, 22, 12), ('arena1', 5, 25, 13), ('arena2', 5, 25, 14), ('arena3', 5, 25, 15), ('rev1', 6, 28, 16), ('rev2', 6, 28, 17), ('rev4', 6, 28, 18), ('volta1', 7, 31, 19), ('volta2', 7, 31, 20), ('volta3', 7, 32, 21)) f(id, ato, etapa, ordem) where f.ato = a and v_frag ? f.id) < 3;
    v_luz := least(v_luz, (jogo.inteiro(p->'despertar', 0, 7))::int);
    v_out := v_out || jsonb_build_object('fragmentos', v_frag, 'despertar', v_luz, 'dons', (select jsonb_agg(coalesce(d.id, '') order by n) from generate_series(1, 7) n
      left join (values ('onda', 1), ('sede', 1), ('fonte', 1), ('rastro', 2), ('revide', 2), ('furia', 2), ('nevasca', 3), ('couraca', 3), ('estilhaco', 3), ('raio', 4), ('execucao', 4), ('pressa', 4), ('queda', 5), ('ceu', 5), ('folego', 5), ('critico', 6), ('segunda', 6), ('partilha', 6), ('aurora', 7), ('eterno', 7), ('inteiro', 7)) d(id, ato) on d.ato = n and n <= v_luz and jsonb_typeof(p->'dons') = 'array' and p->'dons'->>(n - 1) = d.id));
  end if;
  return v_out;
end $$;

create or replace function jogo.salvar_base(p_dados jsonb, p_extras jsonb, p_revisao bigint) returns jsonb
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
  select moedas + (case when v_etapa <= 14 then 260 when v_etapa <= 24 then 900 else 2600 end) * (v_ativo / 60) + 5000 * (v_fim / 60), xp + 60 * (v_ativo / 60) + 170 * (v_fim / 60) into v_teto_m, v_teto_x from jogo.etapa where etapa = v_etapa;
  if v_xp > v_teto_x then v_xp := greatest(v_teto_x, case when tem then a.xp else 0 end); v_cortes := v_cortes + 1; end if;
  select max(nivel) into v_nivel from jogo.nivel where xp <= v_xp;
  select string_agg(i.id, ',') into v_ruim from jogo.item i where d->'owned' ? i.id and i.nivel > v_nivel and not (tem and a.dados->'owned' ? i.id);
  if v_ruim is not null then return jogo.recusar(v_id, 'nivel_baixo', v_ruim); end if;
  select coalesce(sum(custo), 0) + case when (d->>'coatOwned')::boolean then 0 else 0 end into v_gasto from jogo.item i where d->'owned' ? i.id;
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

create or replace function jogo.vigia(p_user uuid, p_dados jsonb, a jogo.save, r jsonb) returns void
language plpgsql volatile set search_path = '' as $$
declare d jsonb; v_etapa int; v_nivel int; v_x text; v_n bigint; v_teto bigint;
begin
  if a.user_id is null or p_dados is null or jsonb_typeof(p_dados) <> 'object' or r->>'motivo' in ('devagar', 'formato', 'outro_aparelho') then return; end if;
  d := jogo.limpa(p_dados); v_etapa := (d->>'questStep')::int;
  select string_agg(k, ',' order by k) into v_x from jsonb_object_keys(p_dados) k where k in ('admin', 'isAdmin', 'papel', 'role') and p_dados->k not in ('false'::jsonb, 'null'::jsonb);
  if v_x is not null then perform jogo.aponta(p_user, 'campo', v_x, v_x); end if;
  if (r->>'ok')::boolean then
    if (d->>'coins')::bigint > 10 * (r->>'moedas')::bigint + 60000 or (d->>'xp')::bigint > 10 * (r->>'xp')::bigint + 10000 then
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
    select moedas + (case when a.etapa <= 14 then 260 when a.etapa <= 24 then 900 else 2600 end) * (a.tempo_ativo + 600) / 60 + 5000 * (a.tempo_fim + 600) / 60 into v_teto from jogo.etapa where etapa = v_etapa;
    if v_n > 3 * v_teto + 3000 then perform jogo.aponta(p_user, 'compras', v_x, v_n || ' gastos, teto ' || v_teto); end if;
  elsif r->>'motivo' = 'bispo_falso' then
    v_n := (v_etapa >= 7)::int + (v_etapa >= 13)::int + (v_etapa >= 19)::int + (v_etapa >= 23)::int;
    if (d->>'bishopsDefeated')::int >= v_n + 2 then perform jogo.aponta(p_user, 'bispo', d->>'bishopsDefeated', (d->>'bishopsDefeated') || ' Bispos na etapa ' || v_etapa); end if;
  end if;
exception when others then
  raise warning 'antitrapaça: % (ninguém foi punido)', sqlerrm;
end $$;
