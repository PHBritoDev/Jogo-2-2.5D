/** Mod 474 — trava de conteúdo (CSP): a página só roda os scripts que têm a marca certa. Mudou um <script> embutido?
 *  `node tools/seguranca/csp.mjs` regrava as marcas; tests/seguranca-mod474.test.mjs acusa se alguém esquecer. */
import fs from 'node:fs'; import { createHash } from 'node:crypto';
import { SUPABASE_URL } from '../../conta-config.js';
export const PAGINAS = ['index.html', 'mundo-3d-prototype.html'];
const TAG = /<meta http-equiv="Content-Security-Policy" content="[^"]*">\n?/;
export function csp(html) {
  const marcas = [...html.replace(/\r\n/g, '\n').matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
  return ["default-src 'self'", `script-src 'self' https://cdn.jsdelivr.net/npm/three@0.160.0/ 'wasm-unsafe-eval' blob: ${marcas.join(' ')}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' data: blob:", "font-src 'self' data:",
    `connect-src 'self' data: blob: https://cdn.jsdelivr.net/npm/three@0.160.0/ ${SUPABASE_URL}`, "worker-src 'self' blob:", "frame-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'self'"].join('; ');
}
export function aplica(html) { const nl = html.includes('\r\n') ? '\r\n' : '\n', s = html.replace(/\r\n/g, '\n').replace(TAG, ''); return s.replace('<meta charset="UTF-8">\n', () => '<meta charset="UTF-8">\n<meta http-equiv="Content-Security-Policy" content="' + csp(s) + '">\n').replace(/\n/g, nl); }
if (process.argv[1] && /csp\.mjs$/.test(process.argv[1])) for (const p of PAGINAS) { const f = new URL('../../' + p, import.meta.url), a = fs.readFileSync(f, 'utf8'), b = aplica(a); if (!TAG.test(b)) throw Error(p); if (a !== b) fs.writeFileSync(f, b); console.log(p, a === b ? 'igual' : 'atualizado'); }
