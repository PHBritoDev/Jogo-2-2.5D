/**
 * Mod 474 — migrações do servidor com as regras tiradas do jogo.
 * A primeira migração (contas_e_save) JÁ ESTÁ no servidor e não muda mais. Quando preço, teto ou nível muda no jogo,
 * `node tools/seguranca/monta-migracao.mjs` refaz só a migração TETOS, que ainda não foi aplicada (Mod 500). Depois de aplicar uma,
 * troque TETOS por um arquivo novo.
 */
import fs from 'node:fs';
import { sql } from './tabelas.mjs';
import { LEVELS } from '../../progression3d.js';
import { ATOS, FORMA_FINAL } from '../../evolucao.js';
import { TROCA, ECONOMIA } from '../../moedas3d.js';
import { IDS, MAGIAS as TABELA_MAGIAS, NIVEIS, TETO_DOS_PONTOS } from '../../maestria.js';
import { LEGADO } from '../../legado.js';
import { MARCAS } from '../../marcas.js';
/** Migração de 21/12: os quatro poderes de então, congelados. A lista nova entra em legado(). */
const PODERES = ['espinhos', 'vortices', 'fera', 'sentencas'].map((id, i) => ({ id, bispo: i + 1 }));
import { EXTRA_RE } from '../../conta-nuvem.js';
import { CONTADORES } from '../../conquistas.js';
import { MATERIAIS, MAX_PILHA } from '../../materiais.js';
import { ORDEM, MAX as MAX_FORJA } from '../../forja.js';
import { MAX_K, VAGAS } from '../../encomendas.js';
import { RAROS } from '../../cavalos-raros.js';
const PASTA = '../../supabase/migrations/';
export const DESTINO = new URL(PASTA + '20261225030000_contas_e_save.sql', import.meta.url);
const ANTITRAPACA = new URL(PASTA + '20261225180000_antitrapaca.sql', import.meta.url);
export const TETOS = new URL(PASTA + '20261231110000_tetos_das_etapas.sql', import.meta.url);
/** A primeira migração sem as tabelas: os pedaços do modelo que têm de continuar iguais. */
export const partesDoModelo = () => fs.readFileSync(new URL('./modelo.sql', import.meta.url), 'utf8').replace(/\r\n/g, '\n').split(/__NIVEIS__|__TABELAS__/);
const troca = { item: ['id', 'custo', 'nivel', 'etapa', 'requer'], etapa: ['etapa', 'moedas', 'xp', 'segundos'], conquista: ['id', 'premio', 'meta', 'contador'] };
/** Regras de hoje por cima das que estão no servidor. Não toca em conta nem em progresso de ninguém. */
export function tetos() {
  const tabelas = sql().trimEnd().split(/;\n(?=insert)|;$/).filter(Boolean).map(t => { const nome = t.match(/jogo\.(\w+)/)[1], [chave, ...cols] = troca[nome];
    return t + `\non conflict (${chave}) do update set ${cols.map(c => c + ' = excluded.' + c).join(', ')};`; });
  return '-- Preços, tetos por etapa, conquistas e níveis de hoje do jogo (gerado por tools/seguranca/monta-migracao.mjs).\n-- Aplicar antes de publicar a versão do jogo que mudou as regras.\n' +
    tabelas.join('\n') + '\ninsert into jogo.nivel (nivel, xp) values ' + LEVELS.map((x, i) => `(${i + 1}, ${x})`).join(', ') + '\non conflict (nivel) do update set xp = excluded.xp;\n';
}
export const EVOLUCAO = new URL(PASTA + '20261229160000_evolucao.sql', import.meta.url);
/** Mod 501: o servidor passa a guardar fragmentos, Despertar e dons, e só aceita o que a etapa permite. O resto é cortado em silêncio, sem punir. */
export function evolucao() {
  const velho = fs.readFileSync(DESTINO, 'utf8').replace(/\r\n/g, '\n'), pega = nome => { const i = velho.indexOf('create function jogo.' + nome + '('), j = velho.indexOf('\n$$;', i), k = velho.indexOf('\nend $$;', i); return velho.slice(i, k > 0 && (j < 0 || k < j) ? k + 8 : j + 4).replace('create function', 'create or replace function'); };
  const frag = ATOS.flatMap((a, i) => a.frag.map((f, j) => `('${f.id}', ${i + 1}, ${f.etapa}, ${i * 3 + j + 1})`)).join(', '), dom = ATOS.flatMap((a, i) => a.dons.map(d => `('${d.id}', ${i + 1})`)).join(', ');
  const limpa = pega('limpa').replace("v_stats jsonb := '{}'::jsonb;", "v_stats jsonb := '{}'::jsonb; v_frag jsonb; v_luz int;").replace('  return v_out;\n', `  -- Mod 501: quem salvou antes da evolução continua sem o campo, e o jogo entrega o que a história já deu.
  if p ? 'despertar' then
    select coalesce(jsonb_agg(f.id order by f.ordem), '[]'::jsonb) into v_frag from (values ${frag}) f(id, ato, etapa, ordem)
      where jsonb_typeof(p->'fragmentos') = 'array' and p->'fragmentos' ? f.id and f.etapa <= (v_out->>'questStep')::int;
    -- um Despertar para cada ato seguido com os três fragmentos
    select coalesce(min(a) - 1, 7) into v_luz from generate_series(1, 7) a where (select count(*) from (values ${frag}) f(id, ato, etapa, ordem) where f.ato = a and v_frag ? f.id) < 3;
    v_luz := least(v_luz, (jogo.inteiro(p->'despertar', 0, 7))::int);
    v_out := v_out || jsonb_build_object('fragmentos', v_frag, 'despertar', v_luz, 'dons', (select jsonb_agg(coalesce(d.id, '') order by n) from generate_series(1, 7) n
      left join (values ${dom}) d(id, ato) on d.ato = n and n <= v_luz and jsonb_typeof(p->'dons') = 'array' and p->'dons'->>(n - 1) = d.id));
  end if;
  return v_out;
`);
  const extras = pega('limpa_extras').replace(/key ~ '[^']+'/, () => "key ~ '" + EXTRA_RE.source + "'");
  return '-- Mod 501 — evolução: fragmentos, Despertar, dons e a pelagem do cavalo no save (gerado por tools/seguranca/monta-migracao.mjs).\n-- Aplicar antes de publicar a versão do jogo com a evolução.\n' + limpa + '\n\n' + extras + '\n';
}
export const MOEDAS = new URL(PASTA + '20261229170000_moedas.sql', import.meta.url);
/** Mod 502: a escala nova das moedas. Save sem o campo `economia` é convertido com a mesma conta do jogo; os ganhos por minuto e as folgas acompanham. */
export function moedas() {
  const muda = (s, ...ps) => { for (const [a, b] of ps) { if (s.split(a).length !== 2) throw Error('servidor mudou: ' + a); s = s.replace(a, () => b); } return s; };
  const pega = (arq, ini, nome) => { const v = fs.readFileSync(arq, 'utf8').replace(/\r\n/g, '\n'), i = v.indexOf('create function ' + ini + '('), j = v.indexOf('\nend $$;', i); if (i < 0) throw Error(ini); return v.slice(i, j + 8).replace('create function ' + ini, 'create or replace function ' + nome); };
  const evo = evolucao(), a = evo.indexOf('create or replace function jogo.limpa('), limpa = evo.slice(a, evo.indexOf('\nend $$;', a) + 8);
  const fator = 'case ' + TROCA.slice(0, -1).map(([ate, f]) => `when v_e <= ${ate} then ${f}`).join(' ') + ` else ${TROCA.at(-1)[1]} end`;
  const L = muda(limpa, ['language plpgsql immutable', 'language plpgsql stable'], [' v_luz int;', ' v_luz int; v_e int; v_c bigint;'], ["jogo.inteiro(p->'coins', 0, 1000000)", "jogo.inteiro(p->'coins', 0, 100000000)"],
    ['  -- Mod 501:', `  -- Mod 502: moeda da escala antiga vira a nova uma vez só. Rende de 10 vezes para cima, até pagar o que falta comprar.
  if jogo.inteiro(p->'economia', 0, 99) < ${ECONOMIA} then
    v_e := (v_out->>'questStep')::int; v_c := least(1000000, (v_out->>'coins')::bigint);
    v_out := v_out || jsonb_build_object('coins', greatest(v_c * 10, least(v_c * ${fator},
      (select coalesce(sum(i.custo), 0) from jogo.item i where i.etapa <= v_e and not v_out->'owned' ? i.id))));
  end if;
  v_out := v_out || jsonb_build_object('economia', ${ECONOMIA});
  -- Mod 501:`]);
  const S = muda(pega(DESTINO, 'public.salvar_save', 'jogo.salvar_base'), ['moedas + 2 * (v_ativo / 60) + 70 * (v_fim / 60)', 'moedas + (case when v_etapa <= 14 then 260 when v_etapa <= 24 then 900 else 2600 end) * (v_ativo / 60) + 5000 * (v_fim / 60)'], ['xp + 8 * (v_ativo / 60)', 'xp + 60 * (v_ativo / 60)'], ['then 25 else 0 end into v_gasto', 'then 0 else 0 end into v_gasto']);
  const V = muda(pega(ANTITRAPACA, 'jogo.vigia', 'jogo.vigia'), ["(r->>'moedas')::bigint + 5000", "(r->>'moedas')::bigint + 60000"], ['moedas + 2 * (a.tempo_ativo + 600) / 60 + 70 * (a.tempo_fim + 600) / 60', 'moedas + (case when a.etapa <= 14 then 260 when a.etapa <= 24 then 900 else 2600 end) * (a.tempo_ativo + 600) / 60 + 5000 * (a.tempo_fim + 600) / 60'], ['3 * v_teto + 300', '3 * v_teto + 3000']);
  return '-- Mod 502 — moedas na escala nova (gerado por tools/seguranca/monta-migracao.mjs). Aplicar junto com as duas anteriores, antes de publicar.\n' + [L, S, V].join('\n\n') + '\n';
}
export const MAGIAS = new URL(PASTA + '20261229180000_magias.sql', import.meta.url);
/** Mod 503: pontos, caminho e poder do Bispo no save. O que a etapa não permite é cortado; save sem o campo continua sem ele. */
export function magias() {
  const m = moedas(), a = m.indexOf('create or replace function jogo.limpa('), base = m.slice(a, m.indexOf('\nend $$;', a) + 8), q = s => "'" + s + "'";
  const teto = TETO_DOS_PONTOS.map(([ate, n]) => 'when v_e <= ' + ate + ' then ' + n).join(' '), pares = IDS.flatMap(id => TABELA_MAGIAS[id].caminhos.map(c => '(' + q(id) + ', ' + q(c.id) + ')')).join(', ');
  const novo = `  -- Mod 503: magias que evoluem. Só id conhecido, com o teto da etapa; caminho só do nível III em diante; poder só de Bispo vencido.
  if jsonb_typeof(p->'magias') = 'object' then
    v_e := (v_out->>'questStep')::int; v_t := case ${teto} else 9999 end;
    select coalesce(jsonb_object_agg(id, n), '{}'::jsonb) into v_m from (select id, least(v_t, jogo.inteiro(p->'magias'->id, 0, 9999)) n from unnest(array[${IDS.map(q).join(',')}]) id) z where n > 0;
    v_out := v_out || jsonb_build_object('magias', v_m,
      'caminhos', (select coalesce(jsonb_object_agg(c.id, c.via), '{}'::jsonb) from (values ${pares}) c(id, via) where jsonb_typeof(p->'caminhos') = 'object' and p->'caminhos'->>c.id = c.via and coalesce((v_m->>c.id)::int, 0) >= ${NIVEIS[2]}),
      'poderBispo', coalesce((select b.id from (values ${PODERES.map(x => '(' + q(x.id) + ', ' + x.bispo + ')').join(', ')}) b(id, n) where p->>'poderBispo' = b.id and b.n <= (v_out->>'bishopsDefeated')::int), ''));
  end if;
`;
  const i = base.lastIndexOf('  return v_out;\n'); if (i < 0 || !base.includes(' v_c bigint;')) throw new Error('jogo.limpa mudou de forma');
  return '-- Mod 503 — magias que evoluem e poder do Bispo no save (gerado por tools/seguranca/monta-migracao.mjs). Aplicar junto com as três anteriores, antes de publicar.\n' + (base.slice(0, i) + novo + base.slice(i)).replace(' v_c bigint;', ' v_c bigint; v_t int; v_m jsonb;') + '\n';
}
export const CONQUISTAS = new URL(PASTA + '20261230120000_conquistas.sql', import.meta.url);
/** Mod 530: os contadores novos das conquistas. Sem eles no save, o servidor chamaria de falsa a conquista de quem jogou certo. */
export function conquistas() {
  const m = magias(), a = m.indexOf('create or replace function jogo.limpa('), f = m.slice(a, m.indexOf('\nend $$;', a) + 8), velho = /foreach k in array array\[[^\]]+\] loop/;
  if (!velho.test(f)) throw new Error('jogo.limpa mudou de forma');
  return '-- Mod 530 — contadores das conquistas novas (gerado por tools/seguranca/monta-migracao.mjs). Aplicar junto com as quatro anteriores, antes de publicar.\n' +
    f.replace(velho, () => "foreach k in array array['" + CONTADORES.join("','") + "'] loop") + '\n';
}
export const FORJA = new URL(PASTA + '20261230130000_forja.sql', import.meta.url);
/** Mod 545: peças, nível das espadas, fusões e treino do cavalo no save. Só id conhecido; nível só de espada comprada; fundida só se houver uma mais nova. */
export function forja() {
  const c = conquistas(), a = c.indexOf('create or replace function jogo.limpa('), f = c.slice(a, c.indexOf('\nend $$;', a) + 8), q = s => "'" + s + "'", i = f.lastIndexOf('  return v_out;\n'); if (i < 0) throw new Error('jogo.limpa mudou de forma');
  const ids = ORDEM.map((id, n) => '(' + q(id) + ', ' + n + ')').join(', '), meu = x => `(${x} = 'prota' or v_out->'owned' ? ${x})`;
  const novo = `  -- Mod 545: o que os inimigos largam e o que se melhora com isso.
  if jsonb_typeof(p->'forja') = 'object' then
    v_out := v_out || jsonb_build_object(
      'materiais', (select coalesce(jsonb_object_agg(id, n), '{}'::jsonb) from (select id, jogo.inteiro(p->'materiais'->id, 0, ${MAX_PILHA}) n from unnest(array[${MATERIAIS.map(m => q(m.id)).join(',')}]) id) z where n > 0),
      'azar', jsonb_build_object('garra', jogo.inteiro(p->'azar'->'garra', 0, 9), 'couro', jogo.inteiro(p->'azar'->'couro', 0, 9), 'cristal', jogo.inteiro(p->'azar'->'cristal', 0, 9)),
      'forja', jsonb_build_object('cavalo', jogo.inteiro(p->'forja'->'cavalo', 0, ${MAX_FORJA}),
        'nivel', (select coalesce(jsonb_object_agg(id, n), '{}'::jsonb) from (select e.id, jogo.inteiro(p->'forja'->'nivel'->e.id, 0, ${MAX_FORJA}) n from (values ${ids}) e(id, ordem) where ${meu('e.id')}) z where n > 0),
        'fundidas', (select coalesce(jsonb_agg(e.id order by e.ordem), '[]'::jsonb) from (values ${ids}) e(id, ordem) where jsonb_typeof(p->'forja'->'fundidas') = 'array' and p->'forja'->'fundidas' ? e.id and ${meu('e.id')}
          and exists (select 1 from (values ${ids}) d(id, ordem) where d.ordem > e.ordem and v_out->'owned' ? d.id))));
  end if;
`;
  // Mod 550: encomendas da loja. Só o número da proposta, o ato, se foi aceita e quantos bandos caíram: o texto e o pagamento saem do jogo.
  const ped = `  if jsonb_typeof(p->'encomendas') = 'object' then
    v_out := v_out || jsonb_build_object('encomendas', jsonb_build_object('n', jogo.inteiro(p->'encomendas'->'n', 0, ${MAX_K}),
      'l', (select coalesce(jsonb_agg(jsonb_build_object('k', jogo.inteiro(q.v->'k', 0, ${MAX_K}), 'a', jogo.inteiro(q.v->'a', 1, 7), 'e', jogo.inteiro(q.v->'e', 0, 1), 'p', jogo.inteiro(q.v->'p', 0, 9)) order by q.o), '[]'::jsonb)
        from jsonb_array_elements(case when jsonb_typeof(p->'encomendas'->'l') = 'array' then p->'encomendas'->'l' else '[]'::jsonb end) with ordinality q(v, o) where q.o <= ${VAGAS} and jsonb_typeof(q.v) = 'object')));
  end if;
  -- Mod 552: cavalos raros. Só id conhecido e da etapa em que ele aparece em diante.
  if jsonb_typeof(p->'raros') = 'array' then
    v_out := v_out || jsonb_build_object('raros', (select coalesce(jsonb_agg(r.id order by r.de), '[]'::jsonb) from (values ${RAROS.map(r => `(${q(r.id)}, ${r.de})`).join(', ')}) r(id, de) where p->'raros' ? r.id and (v_out->>'questStep')::int >= r.de));
  end if;
  -- Mod 557: forma final. Só na etapa da última luta em diante.
  if p ? 'formaFinal' then
    v_out := v_out || jsonb_build_object('formaFinal', (v_out->>'questStep')::int > ${FORMA_FINAL.etapa} or ((v_out->>'questStep')::int = ${FORMA_FINAL.etapa} and p->'formaFinal' = 'true'::jsonb));
  end if;
`;
  return '-- Mod 545 — peças, forja, fusão e treino do cavalo (gerado por tools/seguranca/monta-migracao.mjs). Aplicar junto com as cinco anteriores, antes de publicar.\n' + f.slice(0, i).replace("in ('aurora','vigilia','quantum','celeste')", `in (${ORDEM.filter(s => s !== 'prota').map(q).join(',')})`) + novo + ped + f.slice(i) + '\n';
}
export const LEGADO_SQL = new URL(PASTA + '20261231120000_legado.sql', import.meta.url);
/** Mod 565: um poder por Bispo vencido, com pontos e caminho como as magias. Só poder daquele Bispo, só de Bispo vencido; pontos só do que é seu. */
export function legado() {
  const c = forja(), a = c.indexOf('create or replace function jogo.limpa('), f = c.slice(a, c.indexOf('\nend $$;', a) + 8), q = s => "'" + s + "'", i = f.lastIndexOf('  return v_out;\n'); if (i < 0 || !f.includes(' v_m jsonb;')) throw new Error('jogo.limpa mudou de forma');
  const teto = TETO_DOS_PONTOS.map(([ate, n]) => 'when v_e <= ' + ate + ' then ' + n).join(' '), pares = [...IDS.map(id => [id, TABELA_MAGIAS[id]]), ...LEGADO.map(x => [x.id, x])].flatMap(([id, m]) => m.caminhos.map(k => '(' + q(id) + ', ' + q(k.id) + ')')).join(', ');
  const novo = `  -- Mod 565: poderes ganhos dos Bispos.
  if jsonb_typeof(p->'legado') = 'array' then
    v_e := (v_out->>'questStep')::int; v_t := case ${teto} else 9999 end;
    v_out := v_out || jsonb_build_object('legado', (select jsonb_agg(coalesce((select b.id from (values ${LEGADO.map(x => '(' + q(x.id) + ', ' + x.bispo + ')').join(', ')}) b(id, bispo) where b.bispo = n and p->'legado'->>(n - 1) = b.id and n <= (v_out->>'bishopsDefeated')::int), '') order by n) from generate_series(1, 4) n));
    select coalesce(jsonb_object_agg(id, n), '{}'::jsonb) into v_m from (select id, least(v_t, jogo.inteiro(case when jsonb_typeof(p->'magias') = 'object' then p->'magias'->id end, 0, 9999)) n from unnest(array[${IDS.map(q).join(',')}]) id
      union all select id, least(v_t, jogo.inteiro(case when jsonb_typeof(p->'magias') = 'object' then p->'magias'->id end, 0, 9999)) from jsonb_array_elements_text(v_out->'legado') id where id <> '') z where n > 0;
    v_out := v_out || jsonb_build_object('magias', v_m,
      'caminhos', (select coalesce(jsonb_object_agg(c.id, c.via), '{}'::jsonb) from (values ${pares}) c(id, via) where jsonb_typeof(p->'caminhos') = 'object' and p->'caminhos'->>c.id = c.via and coalesce((v_m->>c.id)::int, 0) >= ${NIVEIS[2]}),
      'poderBispo', case when jsonb_typeof(p->'poderBispo') = 'string' and v_out->'legado' ? (p->>'poderBispo') then p->>'poderBispo' else '' end);
  end if;
  -- Mod 567: marcas da espada e do cavalo, só a escolha que existe e que o nível já abriu.
  if v_out ? 'forja' and jsonb_typeof(p->'forja'->'marcas') = 'object' then
    v_out := jsonb_set(v_out, '{forja,marcas}', (select coalesce(jsonb_object_agg(m.vaga, m.id), '{}'::jsonb) from (values ${MARCAS.flatMap(x => x.ops.map(o => '(' + [q(x.vaga), q(o.id), q(x.de), x.nivel].join(', ') + ')')).join(', ')}) m(vaga, id, de, nivel)
      where p->'forja'->'marcas'->>m.vaga = m.id and m.nivel <= case when m.de = 'cavalo' then (v_out->'forja'->>'cavalo')::int else coalesce((select max(n.value::int) from jsonb_each_text(v_out->'forja'->'nivel') n), 0) end));
  end if;
`;
  return '-- Mods 565 e 567 — poder sorteado de cada Bispo e marcas da espada e do cavalo (gerado por tools/seguranca/monta-migracao.mjs). Aplicar junto com as seis anteriores, antes de publicar.\n' + f.slice(0, i) + novo + f.slice(i) + '\n';
}
if (process.argv[1] && /monta-migracao\.mjs$/.test(process.argv[1])) { fs.writeFileSync(TETOS, tetos()); fs.writeFileSync(EVOLUCAO, evolucao()); fs.writeFileSync(MOEDAS, moedas()); fs.writeFileSync(MAGIAS, magias()); fs.writeFileSync(CONQUISTAS, conquistas()); fs.writeFileSync(FORJA, forja()); fs.writeFileSync(LEGADO_SQL, legado()); console.log('ok'); }
