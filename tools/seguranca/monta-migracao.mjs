/** Mod 474 — junta o modelo da migração com as tabelas tiradas do jogo: `node tools/seguranca/monta-migracao.mjs`. */
import fs from 'node:fs';
import { sql } from './tabelas.mjs';
import { LEVELS } from '../../progression3d.js';
export const DESTINO = new URL('../../supabase/migrations/20261225030000_contas_e_save.sql', import.meta.url);
export function monta() {
  return fs.readFileSync(new URL('./modelo.sql', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
    .replace('__NIVEIS__', () => LEVELS.map((x, i) => `(${i + 1}, ${x})`).join(', ')).replace('__TABELAS__', () => sql().trimEnd());
}
if (process.argv[1] && /monta-migracao\.mjs$/.test(process.argv[1])) { fs.writeFileSync(DESTINO, monta()); console.log('ok'); }
