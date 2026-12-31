-- Mods 565 e 567 — poder sorteado de cada Bispo e marcas da espada e do cavalo (gerado por tools/seguranca/monta-migracao.mjs). Aplicar junto com as seis anteriores, antes de publicar.
create or replace function jogo.limpa(p jsonb) returns jsonb
language plpgsql stable set search_path = '' as $$
declare v_nome text; v_out jsonb; k text; v_stats jsonb := '{}'::jsonb; v_frag jsonb; v_luz int; v_e int; v_c bigint; v_t int; v_m jsonb;
begin
  v_nome := coalesce(p->>'playerName', '');
  if v_nome !~ '^[[:alpha:]][[:alpha:] ''.-]{1,15}$' then v_nome := ''; end if;
  foreach k in array array['kills','rescues','perfectBlocks','flawless','places','ruins','bishops','worms','atos','seguidores','vulcao','foices','torre','cobradores','fortes','semErro','kmCavalo','nivel','despertares','poderes','magia','espadas','forja'] loop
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
    'sword', case when p->>'sword' in ('aurora','vigilia','quantum','sakura','celeste') and v_out->'owned' ? (p->>'sword') then p->>'sword' else 'prota' end,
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
  -- Mod 503: magias que evoluem. Só id conhecido, com o teto da etapa; caminho só do nível III em diante; poder só de Bispo vencido.
  if jsonb_typeof(p->'magias') = 'object' then
    v_e := (v_out->>'questStep')::int; v_t := case when v_e <= 1 then 40 when v_e <= 7 then 60 when v_e <= 14 then 109 when v_e <= 20 then 200 when v_e <= 24 then 249 when v_e <= 26 then 400 when v_e <= 30 then 900 when v_e <= 35 then 9999 else 9999 end;
    select coalesce(jsonb_object_agg(id, n), '{}'::jsonb) into v_m from (select id, least(v_t, jogo.inteiro(p->'magias'->id, 0, 9999)) n from unnest(array['magic','magic2','magic3','skill_x_rupture','skill_twin_portals','skill_judgment_dragon','skill_storm_eye','ultimate']) id) z where n > 0;
    v_out := v_out || jsonb_build_object('magias', v_m,
      'caminhos', (select coalesce(jsonb_object_agg(c.id, c.via), '{}'::jsonb) from (values ('magic', 'laminas'), ('magic', 'guarda'), ('magic2', 'concentrada'), ('magic2', 'ampla'), ('magic3', 'ninho'), ('magic3', 'brasa'), ('skill_x_rupture', 'perfura'), ('skill_x_rupture', 'volta'), ('skill_twin_portals', 'larga'), ('skill_twin_portals', 'prisao'), ('skill_judgment_dragon', 'rugido'), ('skill_judgment_dragon', 'fornalha'), ('skill_storm_eye', 'largo'), ('skill_storm_eye', 'raios'), ('ultimate', 'sentenca'), ('ultimate', 'clemencia')) c(id, via) where jsonb_typeof(p->'caminhos') = 'object' and p->'caminhos'->>c.id = c.via and coalesce((v_m->>c.id)::int, 0) >= 45),
      'poderBispo', coalesce((select b.id from (values ('espinhos', 1), ('vortices', 2), ('fera', 3), ('sentencas', 4)) b(id, n) where p->>'poderBispo' = b.id and b.n <= (v_out->>'bishopsDefeated')::int), ''));
  end if;
  -- Mod 545: o que os inimigos largam e o que se melhora com isso.
  if jsonb_typeof(p->'forja') = 'object' then
    v_out := v_out || jsonb_build_object(
      'materiais', (select coalesce(jsonb_object_agg(id, n), '{}'::jsonb) from (select id, jogo.inteiro(p->'materiais'->id, 0, 999) n from unnest(array['garra1','garra2','garra3','couro1','couro2','couro3','cristal1','cristal2','cristal3','campanula','cogumelo','favo','rosabrasa','cerejeira','liriogelo','amora','cacto','raizouro']) id) z where n > 0),
      'azar', jsonb_build_object('garra', jogo.inteiro(p->'azar'->'garra', 0, 9), 'couro', jogo.inteiro(p->'azar'->'couro', 0, 9), 'cristal', jogo.inteiro(p->'azar'->'cristal', 0, 9)),
      'forja', jsonb_build_object('cavalo', jogo.inteiro(p->'forja'->'cavalo', 0, 10),
        'nivel', (select coalesce(jsonb_object_agg(id, n), '{}'::jsonb) from (select e.id, jogo.inteiro(p->'forja'->'nivel'->e.id, 0, 10) n from (values ('prota', 0), ('aurora', 1), ('vigilia', 2), ('quantum', 3), ('sakura', 4), ('celeste', 5)) e(id, ordem) where (e.id = 'prota' or v_out->'owned' ? e.id)) z where n > 0),
        'fundidas', (select coalesce(jsonb_agg(e.id order by e.ordem), '[]'::jsonb) from (values ('prota', 0), ('aurora', 1), ('vigilia', 2), ('quantum', 3), ('sakura', 4), ('celeste', 5)) e(id, ordem) where jsonb_typeof(p->'forja'->'fundidas') = 'array' and p->'forja'->'fundidas' ? e.id and (e.id = 'prota' or v_out->'owned' ? e.id)
          and exists (select 1 from (values ('prota', 0), ('aurora', 1), ('vigilia', 2), ('quantum', 3), ('sakura', 4), ('celeste', 5)) d(id, ordem) where d.ordem > e.ordem and v_out->'owned' ? d.id))));
  end if;
  if jsonb_typeof(p->'encomendas') = 'object' then
    v_out := v_out || jsonb_build_object('encomendas', jsonb_build_object('n', jogo.inteiro(p->'encomendas'->'n', 0, 99999),
      'l', (select coalesce(jsonb_agg(jsonb_build_object('k', jogo.inteiro(q.v->'k', 0, 99999), 'a', jogo.inteiro(q.v->'a', 1, 7), 'e', jogo.inteiro(q.v->'e', 0, 1), 'p', jogo.inteiro(q.v->'p', 0, 9)) order by q.o), '[]'::jsonb)
        from jsonb_array_elements(case when jsonb_typeof(p->'encomendas'->'l') = 'array' then p->'encomendas'->'l' else '[]'::jsonb end) with ordinality q(v, o) where q.o <= 3 and jsonb_typeof(q.v) = 'object')));
  end if;
  -- Mod 552: cavalos raros. Só id conhecido e da etapa em que ele aparece em diante.
  if jsonb_typeof(p->'raros') = 'array' then
    v_out := v_out || jsonb_build_object('raros', (select coalesce(jsonb_agg(r.id order by r.de), '[]'::jsonb) from (values ('rubi', 11), ('fantasma', 17), ('meianoite', 27)) r(id, de) where p->'raros' ? r.id and (v_out->>'questStep')::int >= r.de));
  end if;
  -- Mod 557: forma final. Só na etapa da última luta em diante.
  if p ? 'formaFinal' then
    v_out := v_out || jsonb_build_object('formaFinal', (v_out->>'questStep')::int > 34 or ((v_out->>'questStep')::int = 34 and p->'formaFinal' = 'true'::jsonb));
  end if;
  -- Mod 565: poderes ganhos dos Bispos.
  if jsonb_typeof(p->'legado') = 'array' then
    v_e := (v_out->>'questStep')::int; v_t := case when v_e <= 1 then 40 when v_e <= 7 then 60 when v_e <= 14 then 109 when v_e <= 20 then 200 when v_e <= 24 then 249 when v_e <= 26 then 400 when v_e <= 30 then 900 when v_e <= 35 then 9999 else 9999 end;
    v_out := v_out || jsonb_build_object('legado', (select jsonb_agg(coalesce((select b.id from (values ('espinhos', 1), ('bombardeio', 1), ('crepusculo', 1), ('extincao', 1), ('vortices', 2), ('laminas', 2), ('crescente', 2), ('eclipse', 2), ('juizo', 2), ('fera', 3), ('hidra', 3), ('chamas', 3), ('onda', 3), ('selos', 3), ('sentencas', 4), ('florescer', 4), ('ciclone', 4), ('devorador', 4)) b(id, bispo) where b.bispo = n and p->'legado'->>(n - 1) = b.id and n <= (v_out->>'bishopsDefeated')::int), '') order by n) from generate_series(1, 4) n));
    select coalesce(jsonb_object_agg(id, n), '{}'::jsonb) into v_m from (select id, least(v_t, jogo.inteiro(case when jsonb_typeof(p->'magias') = 'object' then p->'magias'->id end, 0, 9999)) n from unnest(array['magic','magic2','magic3','skill_x_rupture','skill_twin_portals','skill_judgment_dragon','skill_storm_eye','ultimate']) id
      union all select id, least(v_t, jogo.inteiro(case when jsonb_typeof(p->'magias') = 'object' then p->'magias'->id end, 0, 9999)) from jsonb_array_elements_text(v_out->'legado') id where id <> '') z where n > 0;
    v_out := v_out || jsonb_build_object('magias', v_m,
      'caminhos', (select coalesce(jsonb_object_agg(c.id, c.via), '{}'::jsonb) from (values ('magic', 'laminas'), ('magic', 'guarda'), ('magic2', 'concentrada'), ('magic2', 'ampla'), ('magic3', 'ninho'), ('magic3', 'brasa'), ('skill_x_rupture', 'perfura'), ('skill_x_rupture', 'volta'), ('skill_twin_portals', 'larga'), ('skill_twin_portals', 'prisao'), ('skill_judgment_dragon', 'rugido'), ('skill_judgment_dragon', 'fornalha'), ('skill_storm_eye', 'largo'), ('skill_storm_eye', 'raios'), ('ultimate', 'sentenca'), ('ultimate', 'clemencia'), ('espinhos', 'espinhos-mais'), ('espinhos', 'espinhos-prende'), ('bombardeio', 'bombardeio-queima'), ('bombardeio', 'bombardeio-largo'), ('crepusculo', 'crepusculo-fim'), ('crepusculo', 'crepusculo-rapido'), ('extincao', 'extincao-queima'), ('extincao', 'extincao-largo'), ('vortices', 'vortices-mais'), ('vortices', 'vortices-cura'), ('laminas', 'laminas-mais'), ('laminas', 'laminas-fim'), ('crescente', 'crescente-mais'), ('crescente', 'crescente-rapido'), ('eclipse', 'eclipse-largo'), ('eclipse', 'eclipse-cura'), ('juizo', 'juizo-prende'), ('juizo', 'juizo-fim'), ('fera', 'fera-cura'), ('fera', 'fera-largo'), ('hidra', 'hidra-largo'), ('hidra', 'hidra-prende'), ('chamas', 'chamas-mais'), ('chamas', 'chamas-queima'), ('onda', 'onda-prende'), ('onda', 'onda-largo'), ('selos', 'selos-prende'), ('selos', 'selos-largo'), ('sentencas', 'sentencas-fim'), ('sentencas', 'sentencas-largo'), ('florescer', 'florescer-mais'), ('florescer', 'florescer-cura'), ('ciclone', 'ciclone-queima'), ('ciclone', 'ciclone-mais'), ('devorador', 'devorador-cura'), ('devorador', 'devorador-fim')) c(id, via) where jsonb_typeof(p->'caminhos') = 'object' and p->'caminhos'->>c.id = c.via and coalesce((v_m->>c.id)::int, 0) >= 45),
      'poderBispo', case when jsonb_typeof(p->'poderBispo') = 'string' and v_out->'legado' ? (p->>'poderBispo') then p->>'poderBispo' else '' end);
  end if;
  -- Mod 567: marcas da espada e do cavalo, só a escolha que existe e que o nível já abriu.
  if v_out ? 'forja' and jsonb_typeof(p->'forja'->'marcas') = 'object' then
    v_out := jsonb_set(v_out, '{forja,marcas}', (select coalesce(jsonb_object_agg(m.vaga, m.id), '{}'::jsonb) from (values ('e3', 'eco', 'espada', 3), ('e3', 'passo', 'espada', 3), ('e6', 'ferida', 'espada', 6), ('e6', 'contra', 'espada', 6), ('e9', 'irmas', 'espada', 9), ('e9', 'horizonte', 'espada', 9), ('c3', 'couro', 'cavalo', 3), ('c3', 'passada', 'cavalo', 3), ('c6', 'coracao', 'cavalo', 6), ('c6', 'ouvido', 'cavalo', 6), ('c9', 'tropel', 'cavalo', 9), ('c9', 'escudeiro', 'cavalo', 9)) m(vaga, id, de, nivel)
      where p->'forja'->'marcas'->>m.vaga = m.id and m.nivel <= case when m.de = 'cavalo' then (v_out->'forja'->>'cavalo')::int else coalesce((select max(n.value::int) from jsonb_each_text(v_out->'forja'->'nivel') n), 0) end));
  end if;
  return v_out;
end $$;
