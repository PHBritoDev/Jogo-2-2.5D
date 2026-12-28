import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { createHash } from 'node:crypto';
import { criaConta, limpaLocal, PROVEDORES, PKCE_KEY, ESPERA_KEY, SESSAO_KEY, PROGRESSO_KEY } from '../conta-nuvem.js';
const le = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), cena = le('tela-inicial-cena3d.js'), tela = le('tela-inicial.js'), painel = le('conta-painel.js');
const loja = (o = {}) => { const m = new Map(Object.entries(o)); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
const resp = (s, j) => ({ ok: s < 400, status: s, json: async () => j });

test('a cena só usa modelos que já existem no jogo; em código, só o plano da pintura e as brasas', () => {
  const glbs = [...cena.matchAll(/'\.\/([^']+\.(?:glb|webp))'/g)].map(m => m[1]); assert.ok(glbs.length >= 11); for (const g of glbs) assert.ok(fs.existsSync(new URL('../' + g, import.meta.url)), g);
  assert.deepEqual([...new Set([...cena.matchAll(/THREE\.(\w*Geometry)\b/g)].map(m => m[1]))].sort(), ['BufferGeometry', 'PlaneGeometry']); assert.equal(cena.match(/PlaneGeometry/g).length, 1);
});
test('a cena muda com o progresso', () => {
  const f = cena.match(/export function retrato[\s\S]*?\n}/)[0].replace('export ', ''), retrato = new Function('ESPADAS', f + ';return retrato')({ prota: 1, aurora: 1, vigilia: 1, quantum: 1, celeste: 1 });
  assert.deepEqual(retrato(), { vencidos: 0, conhecidos: 0, espada: 'prota', asas: false, amanhece: false });
  assert.deepEqual(retrato({ questStep: 22, bishopsDefeated: 3, owned: ['asas'], equippedSword: 'quantum' }), { vencidos: 3, conhecidos: 3, espada: 'quantum', asas: true, amanhece: false });
  assert.equal(retrato({ questStep: 31, bishopsDefeated: 4 }).amanhece, true); assert.equal(retrato({ bishopsDefeated: 99, equippedSword: '__proto__x' }).vencidos, 4);
});
test('só aparecem as entradas ligadas no servidor; sem rede sobra o e-mail', async () => {
  const c = b => criaConta({ url: 'u', chave: 'k', loja: loja(), busca: b }); assert.deepEqual((await c(async () => resp(200, { external: { google: true, facebook: false, discord: true, github: true } })).provedores()).map(p => p.id), ['google', 'discord']);
  assert.deepEqual(await c(async () => { throw Error('rede'); }).provedores(), []); assert.deepEqual(PROVEDORES.map(p => p.id), ['google', 'facebook', 'discord']);
});
test('entrada social: o código só vale com o segredo deste aparelho, uma vez, por 15 minutos', async () => {
  let t = 1000, corpo; const l = loja(), c = criaConta({ url: 'https://x', chave: 'k', loja: l, agora: () => t, busca: async (u, o) => { corpo = JSON.parse(o.body); return resp(200, { access_token: 'a', refresh_token: 'r', expires_in: 3600, user: { id: 'u9', email: 'a@b.test' } }); } });
  assert.equal(await c.ida('github', 'v'), null); const u = new URL(await c.ida('google', 'https://jogo/')); const s = JSON.parse(l.getItem(PKCE_KEY)).segredo;
  assert.ok(s.length >= 43); assert.equal(u.searchParams.get('code_challenge'), createHash('sha256').update(s).digest('base64url')); assert.ok(!u.href.includes(s)); assert.equal(u.searchParams.get('redirect_to'), 'https://jogo/');
  assert.equal((await c.volta('codigo-valido-1')).ok, true); assert.deepEqual(corpo, { auth_code: 'codigo-valido-1', code_verifier: s }); assert.equal(c.id, 'u9'); assert.equal((await c.volta('codigo-valido-1')).ok, false, 'uma vez só');
  await c.ida('google', 'v'); t += 901000; assert.equal((await c.volta('codigo-valido-2')).ok, false, 'venceu'); await c.ida('google', 'v'); assert.equal((await c.volta('"><script>')).ok, false);
});
test('link de e-mail feito por outra pessoa não abre a conta dela aqui', async () => {
  const link = '#access_token=a&refresh_token=r&expires_in=3600', faz = l => criaConta({ url: '', chave: 'k', loja: l, busca: async () => resp(200, { id: 'u2', email: 'Outro@x.test' }) });
  let l = loja(), c = faz(l); assert.equal(await c.doLink(link), 'confirmado'); assert.equal(c.logado, false); assert.equal(l.getItem(SESSAO_KEY), null);
  l = loja({ [ESPERA_KEY]: JSON.stringify({ email: 'outro@x.test', t: Date.now() }) }); c = faz(l); assert.equal(await c.doLink(link), 'entrou'); assert.equal(c.logado, true); assert.equal(await faz(loja()).doLink(link + '&type=recovery'), 'senha');
});
test('sair da conta leva o progresso dela embora, mas não os ajustes do aparelho', () => {
  const l = loja({ [PROGRESSO_KEY]: '{}', 'seven-sins-3d-side': '1', 'seven-sins-hearts': '2', 'seven-sins-3d-graphics': 'low' }); limpaLocal(l); assert.equal(l.length, 1); assert.equal(l.getItem('seven-sins-3d-graphics'), 'low');
  assert.ok(painel.indexOf('limpaLocal(localStorage)') < painel.indexOf('function monta()'), 'limpa antes de a tela inicial ler o save');
});
test('ID do jogador: do servidor, guardado, e some quando troca a conta', async () => {
  const l = loja({ [SESSAO_KEY]: JSON.stringify({ at: 'a', rt: 'r', fim: 9e15, id: 'u1', email: 'x' }) }); let n = '123456789'; const c = criaConta({ url: '', chave: 'k', loja: l, busca: async u => u.includes('minha_conta') ? resp(200, { adm: false, numero: n }) : resp(200, { access_token: 'b', refresh_token: 'q', expires_in: 1, user: { id: 'u2', email: 'y' } }) });
  await c.quem(); assert.equal(c.numero, '123456789'); assert.equal(JSON.parse(l.getItem(SESSAO_KEY)).numero, '123456789'); await c.entra('y@y.test', 'x'); assert.equal(c.numero, ''); n = '<b>1</b>'; await c.quem(); assert.equal(c.numero, '');
});
test('a tela não monta HTML com texto do jogador e fecha tudo ao entrar', () => { assert.doesNotMatch(tela + cena, /innerHTML|insertAdjacentHTML|outerHTML/); assert.match(cena, /forceContextLoss\(\)/); assert.match(tela, /cena\?\.fecha\(\)/); assert.match(le('hud3d.css'), /#graphics-panel-3d\{[^}]*z-index:45!important/, 'as configurações abrem por cima do menu das galáxias (z 40)'); });
