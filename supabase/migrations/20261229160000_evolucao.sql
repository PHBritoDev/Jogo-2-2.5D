-- Mod 501 — evolução: fragmentos, Despertar, dons e a pelagem do cavalo no save (gerado por tools/seguranca/monta-migracao.mjs).
-- Aplicar antes de publicar a versão do jogo com a evolução.
create or replace function jogo.limpa(p jsonb) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare v_nome text; v_out jsonb; k text; v_stats jsonb := '{}'::jsonb; v_frag jsonb; v_luz int;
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

create or replace function jogo.limpa_extras(p jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) from (
    select key, value from jsonb_each(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end)
    where key ~ '^(seven-sins-3d-(map-v6|side|coliseum|road|brasa-v1|gelo-v[12]|cartas-v1|via-v1|rio-v1|lugar-v1|clock|clima|posto-vigia|memorial-torre|prologo-ceu|cenas-vistas|mirante-posto|oratorio-limpo|lira-trail|village-talk|secret-ruin|guide-wings|pelagem|relicario-v1|relicario-ato3-[a-z0-9_-]{1,40}|caverna-reliquia-[a-z0-9_-]{1,40}|deserto-[a-z0-9_-]{1,40})|seven-sins-(hearts|galaxies))$'
      and jsonb_typeof(value) = 'string' and octet_length(value #>> '{}') <= 24576
    order by key limit 90) q
$$;
