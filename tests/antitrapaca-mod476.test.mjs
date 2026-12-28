import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { criaConta, criaSincronia, leSuspensao, SESSAO_KEY, PROGRESSO_KEY, REV_KEY } from '../conta-nuvem.js';
const le = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n'), sql = le('supabase/migrations/20261225180000_antitrapaca.sql');
const loja = (o = {}) => { const m = new Map(Object.entries(o)); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
const sessao = { [SESSAO_KEY]: JSON.stringify({ at: 'a', rt: 'r', fim: 9e15, id: 'u1', email: 'x@x.test' }) }, S = { id: 1, nivel: 2, motivo: 'indicios', ate: '2027-01-01T00:00:00Z', falta: 3600, contestada: false };

test('o jogo nunca chama as iscas nem manda os campos proibidos', () => {
  const jogo = fs.readdirSync(new URL('../', import.meta.url)).filter(f => /\.(js|html)$/.test(f)).map(le).join('\n'); assert.doesNotMatch(jogo, /dar_moedas|virar_adm/);
  assert.doesNotMatch(jogo, /\bsave\.(admin|isAdmin|papel|role)\b/); const grava = le('mundo-3d-prototype.js').match(/function save3DProgress[\s\S]{0,6000}/)[0]; assert.doesNotMatch(grava, /\b(admin|isAdmin|papel)\s*:/);
});
test('a escada e as travas que protegem inocente estão no servidor', () => {
  assert.match(sql, /array\[1, 7, 30, 90, 180, 365\]/); assert.match(sql, /v_n < 3 or v_fim - v_prim < interval '10 minutes'/); assert.match(sql, /if a\.user_id is null/, 'primeiro envio não conta'); assert.match(sql, /exception when others then\n {2}raise warning/);
  const vigia = sql.match(/create function jogo\.vigia[\s\S]*?end \$\$;/)[0]; for (const m of ['etapa_depressa', 'etapa_volta', 'xp_volta', 'item_sumiu', 'vitorias_demais', 'conquista_falsa']) assert.ok(!vigia.includes(m), m + ' não pode virar indício');
  assert.doesNotMatch(sql, /to anon/); for (const t of ['regra', 'suspensao', 'indicio']) assert.match(sql, new RegExp('alter table jogo\\.' + t + ' enable row level security'));
});
test('só uma resposta clara do servidor vira suspensão', () => {
  for (const x of [null, undefined, true, 'suspensa', {}, { ...S, falta: 0 }, { ...S, falta: -5 }, { ...S, ate: 'xx' }, { ...S, falta: 'NaN' }]) assert.equal(leSuspensao(x), null);
  assert.deepEqual(leSuspensao(S, 1000), { nivel: 2, motivo: 'indicios', ate: Date.parse(S.ate), acaba: 3601000, contestada: false });
});
test('sem rede, erro do servidor e fim do prazo não deixam ninguém preso; relógio errado do aparelho não importa', async () => {
  let t = 5000, r = { status: 200, j: { adm: false, numero: '123456789', suspensao: S } }; const c = criaConta({ url: '', chave: 'k', loja: loja(sessao), agora: () => t, busca: async () => { if (!r) throw Error('rede'); return { ok: r.status < 400, status: r.status, json: async () => r.j }; } });
  await c.quem(); assert.equal(c.suspensao.nivel, 2); t += 3600001; assert.equal(c.suspensao, null, 'acabou'); t = 5000; r.j = { adm: false, numero: '123456789', suspensao: null }; await c.quem(); assert.equal(c.suspensao, null, 'perdoada');
  r = null; await c.quem(); assert.equal(c.suspensao, null); r = { status: 500, j: { suspensao: S } }; await c.quem(); assert.equal(c.suspensao, null, 'erro 500 não vale');
});
test('suspensa: não grava, não apaga o progresso do aparelho e avisa', async () => {
  const p = JSON.stringify({ version: 6, questStep: 9, coins: 3, xp: 5 }), l = loja({ ...sessao, [PROGRESSO_KEY]: p, [REV_KEY]: JSON.stringify({ id: 'u1', rev: 3, marca: 'z' }) }); const avisos = [];
  const c = criaConta({ url: '', chave: 'k', loja: l, busca: async () => ({ ok: true, status: 200, json: async () => ({ ok: false, motivo: 'suspensa', suspensao: S }) }) }), s = criaSincronia({ conta: c, loja: l, avisa: a => avisos.push(a), pergunta: () => assert.fail('não pergunta nada') });
  assert.equal(await s.abre(), 'suspensa'); assert.equal(await s.grava({ ja: true }), 'suspensa'); assert.deepEqual(avisos, ['suspensa', 'suspensa']); assert.equal(l.getItem(PROGRESSO_KEY), p); assert.equal(JSON.parse(l.getItem(REV_KEY)).rev, 3); assert.ok(c.logado);
});
test('a lista do criador e a contestação entram como texto', () => { const x = le('conta-painel.js'); assert.doesNotMatch(x, /innerHTML|insertAdjacentHTML|outerHTML/); assert.match(x, /conta\.ehAdm \? \[lista\]/); });
