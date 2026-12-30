import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as E from '../encomendas.js'; import * as P from '../plantas.js'; import { MATERIAIS, material, leMateriais, guarda } from '../materiais.js'; import { SHOP_SECTORS } from '../progression3d.js'; import { migrateProgress } from '../act1-flow.js';
const le = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), W = le('mundo-3d-prototype.js');

test('encomenda: sempre dá para fazer no ato em que aparece e paga mais que vender', () => {
  for (let a = 1; a <= 7; a++) { const ok = new Set(P.plantasAte(a)); for (let k = 0; k < 500; k++) { const p = E.proposta(k, a); assert.deepEqual(p, E.proposta(k, a)); assert.ok(p.moedas >= 10 && p.n >= 1 && p.porque.length < 95 && p.onde.length < 95); assert.ok(!/—/.test(p.titulo + p.porque + p.onde));
    if (p.tipo === 'planta') assert.ok(ok.has(p.pede), p.pede + ' no ato ' + a); if (p.pede) assert.ok(p.moedas > material(p.pede).vende * p.n * 1.3, p.titulo); if (p.brinde) assert.ok(material(p.brinde.id)); } }
});
test('encomenda: aceitar, recusar, contar e entregar', () => {
  const s = E.leEncomendas(null); assert.ok(E.abastece(s, 2)); assert.equal(s.l.length, 3); assert.ok(!E.abastece(s, 2)); const b = {};
  for (let v = 0; v < 60; v++) { const i = v % 3, q = s.l[i], p = E.proposta(q.k, q.a); assert.equal(E.entrega(s, i, b, 2), null, 'sem aceitar não entrega'); assert.ok(E.aceita(s, i)); assert.ok(!E.aceita(s, i));
    if (p.pede) { guarda(b, p.pede, p.n - 1); const falta = !E.andamento(q, b).pronta; if (falta) guarda(b, p.pede, 1); } else for (let n = 0; n < p.n; n++) E.bandoCaiu(s, true); const tinha = p.pede && b[p.pede]; assert.ok(E.andamento(q, b).pronta, p.titulo); assert.equal(E.entrega(s, i, b, 2).titulo, p.titulo); if (p.pede) assert.equal(tinha - (b[p.pede] || 0), p.n); assert.notEqual(s.l[i].k, q.k); }
  const c = s.l[0].k; E.recusa(s, 0, 2); assert.notEqual(s.l[0].k, c); const n = s.l.map(q => E.proposta(q.k, q.a)); assert.equal(new Set(n.map(p => p.tipo + p.pede)).size, 3, 'três propostas diferentes'); assert.deepEqual(E.leEncomendas(JSON.parse(JSON.stringify(s))), s);
});
test('save: nada inventado entra', () => {
  assert.deepEqual(E.leEncomendas({ n: 2, l: [{ k: 9, e: 1 }, { k: 1, a: 99, e: 7, p: 'x' }, { k: 1 }, 5] }), { n: 2, l: [{ k: 1, a: 7, e: 0, p: 0 }] }); for (const v of ['x', 3, [], { l: 'a' }]) assert.equal(E.leEncomendas(v).l.length, 0);
  const s = migrateProgress({ version: 6, act1Rev: 2, questStep: 10, encomendas: { n: 3, l: [{ k: 2, a: 2, e: 1, p: 1 }] }, materiais: { amora: 3, zz: 4 } }); assert.deepEqual(s.encomendas.l, [{ k: 2, a: 2, e: 1, p: 1 }]); assert.deepEqual(s.materiais, { amora: 3 }); assert.match(le('supabase/migrations/20261230130000_forja.sql'), /'encomendas', jsonb_build_object/);
});
test('plantas: cada região tem as suas, no mesmo lugar sempre, e voltam depois de colhidas', () => {
  const vistas = new Set(); let n = 0; for (let i = -90; i < 90; i++) for (let j = -70; j < 40; j++) { const q = P.canteiro(i, j); if (!q) continue; n++; vistas.add(q.id); assert.deepEqual(q, P.canteiro(i, j)); if (q.id !== 'raizouro') assert.ok(P.FLORA[q.regiao][q.id]); }
  assert.ok(n > 900); assert.equal(vistas.size, 9); for (const m of MATERIAIS.filter(m => m.familia === 'planta')) { assert.ok(vistas.has(m.id)); assert.ok(P.ONDE[m.id]); assert.ok(fs.existsSync(new URL('../assets/ui/materiais/' + m.id + '.webp', import.meta.url))); }
  const q = P.canteiro(...(() => { for (let i = 0; ; i++) if (P.canteiro(i, -3)) return [i, -3]; })()), c = new Map(), eu = { x: q.x, z: q.z }; assert.ok(P.perto(eu, c, 0).some(v => v.key === q.key)); c.set(q.key, 600); assert.ok(!P.perto(eu, c, 599).some(v => v.key === q.key)); assert.ok(P.perto(eu, c, 601).some(v => v.key === q.key));
});
test('loja: toda aba tem nome e pintura; prateleira e ficha no lugar das cartas antigas; dá para coletar tudo', () => {
  for (const s of SHOP_SECTORS) { const m = new RegExp(s.id + ":\\['[^']+','([^']+)'\\]").exec(W); assert.ok(m, s.id); assert.ok(fs.existsSync(new URL('../assets/ui/' + m[1] + '.webp', import.meta.url)), m[1]); }
  assert.match(W, /COLETAR TUDO/); assert.match(W, /txt:'RECUSAR'/); assert.ok(!/shop-card|shop-info/.test(W + le('hud3d.css') + le('menus-vivos.css'))); assert.match(le('mundo-3d-prototype.html'), /id="shop-ficha"/); assert.ok(fs.existsSync(new URL('../assets/ui/loja/fundo.webp', import.meta.url)));
});
