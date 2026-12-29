/**
 * Mod 474 — migrações do servidor com as regras tiradas do jogo.
 * A primeira migração (contas_e_save) JÁ ESTÁ no servidor e não muda mais. Quando preço, teto ou nível muda no jogo,
 * `node tools/seguranca/monta-migracao.mjs` refaz só a migração TETOS, que ainda não foi aplicada (Mod 500). Depois de aplicar uma,
 * troque TETOS por um arquivo novo.
 */
import fs from 'node:fs';
import { sql } from './tabelas.mjs';
import { LEVELS } from '../../progression3d.js';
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
if (process.argv[1] && /monta-migracao\.mjs$/.test(process.argv[1])) { fs.writeFileSync(TETOS, tetos()); console.log('ok'); }
