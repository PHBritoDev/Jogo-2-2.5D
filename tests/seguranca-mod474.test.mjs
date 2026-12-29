import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { PARAM_ADM, EXTRA_RE, criaConta, criaSincronia, guardaParametros, senhaBoa, ehLocal, PROGRESSO_KEY, REV_KEY, ZERA_KEY } from '../conta-nuvem.js';
import { SUPABASE_CHAVE_PUBLICA } from '../conta-config.js';
import { tetos, TETOS, evolucao, EVOLUCAO, partesDoModelo, DESTINO } from '../tools/seguranca/monta-migracao.mjs';
import { aplica, PAGINAS } from '../tools/seguranca/csp.mjs';
import { migrateProgress } from '../act1-flow.js';
const le = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), lf = s => s.replace(/\r\n/g, '\n');
const loja = (o = {}) => { const m = new Map(Object.entries(o)); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
const resp = (s, j) => ({ ok: s < 400, status: s, json: async () => j });
const sessao = (fim = 9e15) => ({ setePecadosConta: JSON.stringify({ at: 'a', rt: 'r', fim, id: 'u1', email: 'x@y.test' }) });

test('preços, tetos e níveis do servidor são os do jogo (mudou a regra? faça uma migração nova)', () => assert.equal(lf(fs.readFileSync(TETOS, 'utf8')), tetos()));
test('evolução: a migração é a gerada pelo jogo de hoje', () => assert.equal(lf(fs.readFileSync(EVOLUCAO, 'utf8')), evolucao()));
test('a migração que já está no servidor não foi mexida', () => { const s = lf(fs.readFileSync(DESTINO, 'utf8')); for (const p of partesDoModelo()) assert.ok(s.includes(p), p.slice(0, 80)); });
test('a trava de conteúdo cobre todos os scripts embutidos (rode tools/seguranca/csp.mjs)', () => { for (const p of PAGINAS) { const s = lf(le(p)); assert.equal(s, lf(aplica(s)), p); assert.doesNotMatch(s, /<[a-z][^>]*\son[a-z]+=/i, p + ' tem evento embutido'); } });
test('nenhuma chave secreta no projeto; só a pública', () => { assert.match(SUPABASE_CHAVE_PUBLICA, /^sb_publishable_/); for (const f of fs.readdirSync(new URL('..', import.meta.url)).filter(f => /\.(js|html|mjs)$/.test(f))) assert.doesNotMatch(le(f), /sb_secret_[A-Za-z0-9]|service_role|xi-api-key/, f); });
test('a tela da conta nunca monta HTML com texto', () => assert.doesNotMatch(le('conta-painel.js'), /innerHTML|insertAdjacentHTML|outerHTML|document\.write/));
test('lista de lembranças igual à do servidor', () => assert.ok(lf(fs.readFileSync(EVOLUCAO, 'utf8')).includes("key ~ '" + EXTRA_RE.source + "'")));
test('todo parâmetro de teste do mundo é fechado ao público', () => {
  const usados = new Set([...le('mundo-3d-prototype.js').matchAll(/URLSearchParams\(location\.search\)\.(?:get|has)\('([A-Za-z0-9_]+)'\)/g)].map(m => m[1])); assert.ok(usados.size > 20);
  for (const k of usados) assert.ok(PARAM_ADM.test(k), k); for (const k of ['build', 'refresh', 'resetGalaxy1', 'loadingcine', 'noloadingcine']) assert.ok(!PARAM_ADM.test(k), k);
});
const barra = async (host, search, conta) => { const h = { u: null, state: null, replaceState(s, t, u) { this.u = u; } }; const r = await guardaParametros({ local: { hostname: host, search, pathname: '/j.html' }, historia: h, conta }); return [r, h.u]; };
test('?adm=1 e ?debug3d=1 no site público só com conta de administrador', async () => {
  const fora = { logado: false, adm: async () => { throw Error('não devia perguntar'); } };
  assert.deepEqual(await barra('phbritodev.github.io', '?adm=1&debug3d=1&build=x', fora), [true, '/j.html?build=x']); assert.deepEqual(await barra('phbritodev.github.io', '?testeVhazrael=1', { logado: true, adm: async () => false }), [true, '/j.html']);
  assert.deepEqual(await barra('phbritodev.github.io', '?adm=1', { logado: true, adm: async () => true }), [false, null]); assert.deepEqual(await barra('127.0.0.1', '?adm=1', fora), [false, null]); assert.ok(!ehLocal('localhost.evil.com'));
});
test('papel de administrador vem do servidor, não do aparelho', async () => { const c = criaConta({ url: 'u', chave: 'k', loja: loja({ setePecadosConta: JSON.stringify({ at: 'a', rt: 'r', fim: 9e15, id: 'u1', adm: true, papel: 'adm' }) }), busca: async () => resp(200, { adm: false }) }); assert.equal(await c.adm(), false); });
test('senha', () => { assert.ok(senhaBoa('cavalo1234')); assert.ok(!senhaBoa('cavalo12')); assert.ok(!senhaBoa('1234567890')); assert.ok(!senhaBoa('a1'.repeat(40))); });
test('crachá vencido é renovado uma vez só, mesmo com vários pedidos juntos', async () => { let n = 0; const l = loja(sessao(0)), c = criaConta({ url: '', chave: 'k', loja: l, busca: async (u, o) => u.includes('refresh_token') ? (n++, resp(200, { access_token: 'novo', refresh_token: 'r2', expires_in: 3600 })) : resp(o.headers.authorization === 'Bearer novo' ? 200 : 401, { ok: true }) }); const r = await Promise.all([c.chama('a'), c.chama('b'), c.chama('c')]); assert.equal(n, 1); assert.ok(r.every(x => x.ok)); });
test('sem internet a conta continua e o jogo não perde nada', async () => { const l = loja({ ...sessao(0), [PROGRESSO_KEY]: '{"questStep":3}' }), c = criaConta({ url: '', chave: 'k', loja: l, busca: async () => { throw Error('rede'); } }); const s = criaSincronia({ conta: c, loja: l }); await s.abre(); assert.ok(c.logado); assert.equal(l.getItem(PROGRESSO_KEY), '{"questStep":3}'); });
const servidor = (l, trata, op = {}) => { const ped = [], c = criaConta({ url: '', chave: 'k', loja: l, busca: async (u, o) => { const f = u.split('/').pop(), b = JSON.parse(o.body); ped.push([f, b]); return resp(200, trata(f, b)); } }); return [criaSincronia({ conta: c, loja: l, ...op }), ped]; };
test('valor cortado pelo servidor volta para o aparelho', async () => { const l = loja({ ...sessao(), [PROGRESSO_KEY]: '{"questStep":1,"coins":999,"xp":9}' }); let v; const [s] = servidor(l, f => f === 'carregar_save' ? { ok: true, save: null } : { ok: true, revisao: 1, moedas: 50, xp: 9 }, { corrige: x => { v = x; } }); assert.equal(await s.abre(), 'salvo'); assert.equal(JSON.parse(l.getItem(PROGRESSO_KEY)).coins, 50); assert.deepEqual(v, { coins: 50, xp: 9 }); });
test('dois aparelhos: pergunta e só troca o que foi escolhido', async () => {
  const nuvem = { ok: true, save: { revisao: 7, dados: { questStep: 5, coins: 1 }, extras: { 'seven-sins-hearts': 'x', 'mal-intencionado': 'y' } } };
  for (const [resposta, etapa] of [['nuvem', 5], ['aqui', 2]]) { const l = loja({ ...sessao(), [PROGRESSO_KEY]: '{"questStep":2,"coins":4}' }); let rec = 0; const [s, ped] = servidor(l, f => f === 'carregar_save' ? nuvem : { ok: true, revisao: 8, moedas: 4, xp: 0 }, { pergunta: async () => resposta, recarrega: () => rec++ }); await s.abre(); assert.equal(JSON.parse(l.getItem(PROGRESSO_KEY)).questStep, etapa); assert.equal(rec, resposta === 'nuvem' ? 1 : 0); assert.equal(l.getItem('mal-intencionado'), null); assert.equal(ped.filter(p => p[0] === 'salvar_save').length, resposta === 'aqui' ? 1 : 0); }
});
test('aparelho novo recebe o jogo da conta sem perguntar; recomeçar zera a conta', async () => {
  let l = loja({ ...sessao(), [PROGRESSO_KEY]: '{"questStep":0}' }), [s] = servidor(l, () => ({ ok: true, save: { revisao: 3, dados: { questStep: 9 }, extras: {} } }), { pergunta: () => assert.fail('perguntou') }); assert.equal(await s.abre(), 'nuvem');
  l = loja({ ...sessao(), [ZERA_KEY]: '1' }); let ped; [s, ped] = servidor(l, f => f === 'recomecar_save' ? { ok: true, revisao: 4 } : { ok: true, save: { revisao: 3, dados: { questStep: 9 }, extras: {} } }); assert.equal(await s.abre(), 'zerado'); assert.equal(l.getItem(ZERA_KEY), null); assert.deepEqual(ped[1], ['recomecar_save', { p_revisao: 3 }]); assert.ok(l.getItem(REV_KEY));
});
test('asas e vitórias nas dunas sobrevivem ao recarregar', () => { const p = migrateProgress({ version: 6, act1Rev: 2, questStep: 26, owned: ['asas'], stats: { worms: 2 } }); assert.ok(p.owned.includes('asas')); assert.equal(p.stats.worms, 2); });
