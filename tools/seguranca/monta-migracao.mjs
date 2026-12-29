/**
 * Mod 474 — migrações do servidor com as regras tiradas do jogo.
 * A primeira migração (contas_e_save) JÁ ESTÁ no servidor e não muda mais. Quando preço, teto ou nível muda no jogo,
 * `node tools/seguranca/monta-migracao.mjs` refaz só a migração TETOS, que ainda não foi aplicada (Mod 500). Depois de aplicar uma,
 * troque TETOS por um arquivo novo.
 */
import fs from 'node:fs';
import { sql } from './tabelas.mjs';
import { LEVELS } from '../../progression3d.js';
import { ATOS } from '../../evolucao.js';
import { EXTRA_RE } from '../../conta-nuvem.js';
const PASTA = '../../supabase/migrations/';
export const DESTINO = new URL(PASTA + '20261225030000_contas_e_save.sql', import.meta.url);
export const TETOS = new URL(PASTA + '20261229150000_tetos_das_etapas.sql', import.meta.url);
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
if (process.argv[1] && /monta-migracao\.mjs$/.test(process.argv[1])) { fs.writeFileSync(TETOS, tetos()); fs.writeFileSync(EVOLUCAO, evolucao()); console.log('ok'); }
