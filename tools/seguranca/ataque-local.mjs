/**
 * Mod 474 — tenta burlar as regras do servidor num Postgres local (PGlite), sem tocar no projeto de verdade.
 * Uso: node tools/seguranca/ataque-local.mjs   (precisa de @electric-sql/pglite; PGLITE_DIR aponta a pasta do pacote)
 */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ATOS } from '../../evolucao.js';
import { tetos, TETOS } from './monta-migracao.mjs';
const dir = process.env.PGLITE_DIR || 'C:/Users/Paulo henrique/Projetos/_ferramentas-jogo/node_modules/@electric-sql/pglite';
const { PGlite } = await import(pathToFileURL(dir + '/dist/index.js').href);
const db = new PGlite();
await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls; create role authenticator login noinherit;
grant anon, authenticated, service_role to authenticator; create schema auth; grant usage on schema auth to anon, authenticated;
create table auth.users (id uuid primary key);
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select nullif(auth.jwt()->>'sub', '')::uuid $$;
grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant execute on functions to anon, authenticated;`);
const PASTA = new URL('../../supabase/migrations/', import.meta.url);
if (fs.readFileSync(TETOS, 'utf8').replace(/\r\n/g, '\n') !== tetos()) console.log('aviso: a migração dos tetos não bate com as regras atuais do jogo (faça uma migração nova)');
for (const f of fs.readdirSync(PASTA).sort()) await db.exec(fs.readFileSync(new URL(f, PASTA), 'utf8'));
let bons = 0; const ruins = [];
const ok = (nome, v, extra = '') => { if (v) bons++; else ruins.push(nome + ' ' + extra); };
const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b';
await db.exec(`insert into auth.users values ('${A}'), ('${B}')`);
async function como(papel, sub, sqltxt, args = [], claims = {}) {
  return db.transaction(async t => {
    await t.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify(sub ? { sub, role: papel, ...claims } : { role: papel, ...claims })]);
    await t.exec('set local role ' + papel);
    return (await t.query(sqltxt, args)).rows;
  }).then(rows => ({ rows }), e => ({ erro: e.message }));
}
const salva = async (u, d, rev, x = {}) => { const r = await como('authenticated', u, 'select public.salvar_save($1::jsonb,$2::jsonb,$3) r', [JSON.stringify(d), JSON.stringify(x), rev]); return r.erro ? { erro: r.erro } : r.rows[0].r; };
const passa = (u, s) => db.exec(`update jogo.save set atualizado_em = now() - interval '${s} seconds' where user_id='${u}'; delete from jogo.ritmo`);
const base = (o = {}) => ({ version: 6, act1Rev: 2, questStep: 0, economia: 2, coins: 0, xp: 0, playerName: 'José', owned: [], stats: { kills: 0 }, achievementsClaimed: [], bishopsDefeated: 0, ...o });

// ---- portas fechadas
for (const t of ['save', 'perfil', 'item', 'recusa', 'ritmo', 'save_antigo', 'etapa']) for (const p of ['anon', 'authenticated']) {
  ok(`${p} lê jogo.${t}`, (await como(p, A, `select * from jogo.${t}`)).erro); ok(`${p} apaga jogo.${t}`, (await como(p, A, `delete from jogo.${t}`)).erro);
}
ok('anon chama salvar', (await como('anon', null, `select public.salvar_save('{}','{}',null)`)).erro);
ok('anon chama carregar', (await como('anon', null, `select public.carregar_save()`)).erro);
ok('visitante anônimo recusado', (await como('authenticated', A, `select public.carregar_save()`, [], { is_anonymous: true })).erro);
ok('sem dono recusado', (await como('authenticated', null, `select public.carregar_save()`)).erro);
for (const f of [`jogo.recusar('${A}','x','y')`, `jogo.conta_ritmo('x',1,1)`, `jogo.quem()`, `jogo.limpa('{}')`]) ok('ajudante ' + f, (await como('authenticated', A, 'select ' + f)).erro);
ok('vira adm sozinho', (await como('authenticated', A, `update jogo.perfil set papel='adm'`)).erro);
ok('cria tabela em public', (await como('authenticated', A, 'create table public.x(a int)')).erro);
await db.exec('create table public.nova(a int); create function public.novaf() returns int language sql as $$ select 1 $$;');
ok('tabela nova nasce fechada', (await como('authenticated', A, 'select * from public.nova')).erro); ok('função nova nasce fechada', (await como('anon', null, 'select public.novaf()')).erro);
await db.exec('drop table public.nova; drop function public.novaf()');
{ // Mod 475: ID do jogador
  const id = async u => (await como('authenticated', u, 'select public.minha_conta() r')).rows?.[0].r.numero, a = await id(A), b = await id(B);
  ok('ID de nove algarismos', /^[1-9]\d{8}$/.test(a) && /^[1-9]\d{8}$/.test(b), a + ' ' + b); ok('IDs diferentes e fora de ordem', a !== b && Math.abs(a - b) > 1); ok('ID não muda', a === await id(A));
  ok('escolhe o próprio ID', (await como('authenticated', A, 'update jogo.perfil set numero=777777777')).erro); ok('nem o servidor troca um ID dado', await db.exec('update jogo.perfil set numero=777777777').then(() => false, () => true));
}
ok('começa como jogador', (await como('authenticated', A, 'select public.minha_conta() r')).rows?.[0].r.adm === false);

// ---- jogo honesto, do começo ao fim, com as tabelas do próprio jogo
const { simula } = await import('../balanco/jornada.mjs'); const { killReward, SHOP_ITEMS } = await import('../../progression3d.js');
const linhas = simula().linhas; let rev = null, est = base(), kills = 0, cortado = 0, tem = new Set();
for (let e = 0; e <= 35; e++) {
  for (const l of linhas.filter(l => l.step === e)) { const r = l.perfil ? killReward(l.perfil, l.step) : { xp: 0, gold: 0 }; est.xp += r.xp * l.n + (l.xp || 0); est.coins += r.gold * l.n + (l.ouro || 0); kills += l.n; }
  if (e === 1) est.coins += 80; if (e % 3 === 2) est.coins += 120; est.stats = { kills }; est.questStep = e;
  est.bishopsDefeated = (e >= 8) + (e >= 14) + (e >= 20) + (e >= 24);
  const nivel = (await import('../../progression3d.js')).levelFromXp(est.xp, (await import('../../evolucao.js')).leEvolucao({}, e, 0).despertar);
  for (const i of SHOP_ITEMS) if (!tem.has(i.id) && e >= i.step && nivel >= i.level && est.coins >= i.cost && (!i.requires || tem.has(i.requires))) { tem.add(i.id); est.coins -= i.cost; }
  est.owned = [...tem]; { const E = (await import('../../evolucao.js')).leEvolucao({}, e, 0); est.fragmentos = E.fragmentos; est.despertar = E.despertar; est.dons = ATOS.map((a, i) => i < E.despertar ? a.dons[i % 3].id : ''); } if (rev) await passa(A, 90);
  const r = await salva(A, est, rev, { 'seven-sins-hearts': '{"hearts":5}' }); if (!r.ok) { ruins.push('honesto parou na etapa ' + e + ' ' + JSON.stringify(r)); break; }
  if (r.moedas !== est.coins || r.xp !== est.xp) cortado++; rev = r.revisao;
}
ok('honesto chega ao fim', est.questStep === 35 && tem.size >= SHOP_ITEMS.length - 1, tem.size + ' itens'); ok('honesto nunca é cortado', cortado === 0, String(cortado));
const cheio = structuredClone(est);
{ const g = (await como('authenticated', A, 'select public.carregar_save() r')).rows[0].r.save.dados; ok('evolução honesta fica inteira', g.despertar === 7 && g.fragmentos.length === 21 && g.dons.join() === est.dons.join(), JSON.stringify([g.despertar, g.fragmentos, g.dons]));
  const lim = async p => (await db.query('select jogo.limpa($1::jsonb) r', [JSON.stringify(p)])).rows[0].r, todos = est.fragmentos, F = await lim({ questStep: 6, despertar: 7, fragmentos: todos, dons: ['sede', 'rastro', 'x', 'raio', 'ceu', 'critico', 'aurora'] });
  ok('Despertar falso é cortado no que a etapa permite', F.despertar === 1 && F.fragmentos.length === 3 && F.dons.join() === 'sede,,,,,,', JSON.stringify([F.despertar, F.fragmentos, F.dons]));
  const D = await lim({ questStep: 35, despertar: 7, fragmentos: todos, dons: ['raio', '<b>', 5, null, 'ceu'] }); ok('dom de outro ato não passa', D.dons.join() === ',,,,ceu,,', JSON.stringify(D.dons));
  const V = await lim({ questStep: 20 }); ok('save antigo segue sem o campo', !('despertar' in V)); const T = await lim({ questStep: 35, despertar: 'x', fragmentos: 'x', dons: {} }); ok('evolução torta não quebra', T.despertar === 0 && T.fragmentos.length === 0 && T.dons.length === 7, JSON.stringify(T.dons)); }

{ // Mod 502: moeda da escala antiga
  const { converteEconomia } = await import('../../moedas3d.js'), lim = async p => (await db.query('select jogo.limpa($1::jsonb) r', [JSON.stringify(p)])).rows[0].r; let ig = 0, n = 0;
  for (const e of [0, 4, 8, 11, 13, 16, 19, 22, 25, 27, 35]) for (const coins of [0, 7, 240, 1500]) for (const owned of [[], ['magic', 'aurora', 'magic3']]) { const p = { questStep: e, coins, owned }; n++; if (Number((await lim(p)).coins) === converteEconomia(p, SHOP_ITEMS).coins) ig++; }
  ok('servidor converte as moedas com a mesma conta do jogo', ig === n, ig + '/' + n); const D = await lim({ questStep: 20, coins: 500, economia: 2 }); ok('quem já converteu não converte de novo', Number(D.coins) === 500 && D.economia === 2);
  const u = '00000000-0000-4000-8000-0000000000e2'; await db.exec(`insert into auth.users values ('${u}')`); const q = await salva(u, { version: 6, act1Rev: 2, questStep: 25, coins: 1100, xp: 5000, owned: ['magic', 'aurora'], stats: { kills: 60 }, bishopsDefeated: 4 }, null); ok('save antigo e cheio de moedas entra sem corte e sem suspeita', q.ok && Number(q.moedas) === converteEconomia({ questStep: 25, coins: 1100, owned: ['magic', 'aurora'] }, SHOP_ITEMS).coins && !q.suspensao, JSON.stringify(q)); await db.exec(`delete from auth.users where id='${u}'`);
}
{ // Mod 503: magias que evoluem
  const lim = async p => (await db.query('select jogo.limpa($1::jsonb) r', [JSON.stringify(p)])).rows[0].r, M = await import('../../maestria.js');
  const V = await lim({ questStep: 20 }); ok('save sem magias segue sem o campo', !('magias' in V) && !('caminhos' in V));
  const F = await lim({ questStep: 1, bishopsDefeated: 0, magias: { magic: 9000, deus: 50, magic2: -5, magic3: '9' }, caminhos: { magic: 'laminas', magic2: 'ampla' }, poderBispo: 'sentencas' });
  ok('pontos falsos param no teto da etapa', Number(F.magias.magic) === M.tetoDosPontos(1) && !('deus' in F.magias) && !('magic2' in F.magias), JSON.stringify(F.magias)); ok('caminho sem o nível III não passa', JSON.stringify(F.caminhos) === '{}', JSON.stringify(F.caminhos)); ok('poder de Bispo vivo não passa', F.poderBispo === '');
  const C = await lim({ questStep: 35, bishopsDefeated: 2, magias: { magic: 300, ultimate: 45 }, caminhos: { magic: 'ninho', ultimate: 'clemencia', x: '<b>' }, poderBispo: 'vortices' }); ok('caminho de outra magia não passa, o certo fica', JSON.stringify(C.caminhos) === '{"ultimate":"clemencia"}' && C.poderBispo === 'vortices', JSON.stringify(C));
  /* Mod 565: poder sorteado de cada Bispo */
  const PB = await lim({ questStep: 35, bishopsDefeated: 2, legado: ['extincao', 'vortices', 'selos', 'devorador'], magias: { extincao: 300, selos: 300, magic: 45, vortices: 9999999 }, caminhos: { extincao: 'extincao-' + M.TUDO.extincao.caminhos[0].tipo, selos: 'selos-cura', vortices: 'extincao-cura' }, poderBispo: 'extincao' });
  ok('poder de Bispo vivo não passa', JSON.stringify(PB.legado) === '["extincao","vortices","",""]', JSON.stringify(PB.legado)); ok('ponto e caminho só do poder que é seu', PB.magias.extincao === 300 && !('selos' in PB.magias) && PB.caminhos.extincao && !PB.caminhos.selos && !PB.caminhos.vortices && PB.poderBispo === 'extincao', JSON.stringify(PB));
  const PB2 = await lim({ questStep: 35, bishopsDefeated: 4, legado: ['devorador', 'devorador', 'fera', '<b>'], poderBispo: 'devorador' }); ok('poder no lugar de outro Bispo não passa', JSON.stringify([PB2.legado, PB2.poderBispo]) === '[["","","fera",""],""]', JSON.stringify(PB2));
  const MK = await lim({ questStep: 35, bishopsDefeated: 2, forja: { cavalo: 4, nivel: { prota: 7 }, fundidas: [], marcas: { e3: 'eco', e6: 'couro', e9: 'irmas', c3: 'passada', c6: 'ouvido', zz: 'eco' } } }); ok('marca só do lugar certo e com o nível', JSON.stringify(MK.forja.marcas) === '{"c3":"passada","e3":"eco"}', JSON.stringify(MK.forja));
  const MK2 = await lim({ questStep: 35, forja: { cavalo: 4, nivel: { prota: 7 }, marcas: ['eco'] } }); ok('marca torta não quebra', !MK2.forja.marcas, JSON.stringify(MK2.forja));
  const PB3 = await lim({ questStep: 35, bishopsDefeated: 4, legado: { 0: 'fera' }, magias: { fera: 90 } }); ok('lista de poderes torta não quebra', !PB3.legado && !('fera' in PB3.magias), JSON.stringify(PB3));
  const T = await lim({ questStep: 35, magias: { magic: { a: 1 } }, caminhos: 'x', poderBispo: 7 }); ok('magias tortas não quebram', JSON.stringify([T.magias, T.caminhos, T.poderBispo]) === '[{},{},""]', JSON.stringify(T)); const L = await lim({ questStep: 35, magias: [1], caminhos: {} }); ok('lista no lugar das magias é ignorada', !('magias' in L));
  let ig = 0; for (let e = 0; e <= 35; e++) if (Number((await lim({ questStep: e, magias: { magic: 9999 } })).magias.magic) === M.tetoDosPontos(e)) ig++; ok('teto das magias é o mesmo no jogo e no servidor', ig === 36, String(ig));
}
// ---- trapaças na conta B
let r = await salva(B, base({ questStep: 1, coins: 5 }), null); ok('começo aceito', r.ok, JSON.stringify(r)); let rb = r.revisao;
const tenta = async (nome, d, motivo, s = 90, rv = rb) => { await passa(B, s); const q = await salva(B, d, rv); ok(nome, q.ok === false && q.motivo === motivo, JSON.stringify(q)); };
await tenta('pula para o fim', base({ questStep: 35 }), 'etapa_depressa', 60); await tenta('volta etapa', base({ questStep: 0 }), 'etapa_volta');
await tenta('espada antes da hora', base({ questStep: 1, owned: ['celeste'] }), 'item_proibido'); await tenta('item inventado', base({ questStep: 1, owned: ['espada-deus'] }), 'item_proibido');
await tenta('melhoria sem a base', base({ questStep: 1, owned: ['magic_plus'] }), 'item_proibido'); await tenta('conquista falsa', base({ questStep: 1, achievementsClaimed: ['dunas'] }), 'conquista_falsa');
await tenta('Bispo falso', base({ questStep: 1, bishopsDefeated: 4 }), 'bispo_falso'); await tenta('vitórias demais', base({ questStep: 1, stats: { kills: 9999 } }), 'vitorias_demais');
await tenta('casaco cedo', base({ questStep: 1, coatOwned: true }), 'item_proibido'); await tenta('revisão velha', base({ questStep: 1 }), 'outro_aparelho', 90, 999); await tenta('revisão vazia', base({ questStep: 1 }), 'outro_aparelho', 90, null);
await tenta('nível baixo para a compra', base({ questStep: 5, owned: ['magic2'], xp: 0 }), 'nivel_baixo');
await passa(B, 90); r = await salva(B, base({ questStep: 1, coins: 999999, xp: 999999 }), rb); ok('moedas e XP infinitos são cortados', r.ok && r.moedas < 3000 && r.xp < 420, JSON.stringify(r)); rb = r.revisao;
for (const [n, v] of [['texto', '"9"'], ['1e400', '1e400'], ['negativo', '-50'], ['quebrado', '1.9'], ['lista', '[9]'], ['objeto', '{"a":1}']]) { await passa(B, 90); const q = await como('authenticated', B, `select public.salvar_save(jsonb_set($1::jsonb,'{coins}',$2::jsonb),'{}',$3) r`, [JSON.stringify(base({ questStep: 1, xp: 999 })), v, rb]); const w = q.rows?.[0].r; ok('moeda em ' + n, w && w.ok && w.moedas >= 0 && w.moedas < 4000, JSON.stringify(q)); if (w?.ok) rb = w.revisao; }
await passa(B, 90); r = await salva(B, { ...base({ questStep: 1, xp: 999 }), playerName: '<img src=x onerror=alert(1)>', admin: true, papel: 'adm', sword: '"><script>', loadout: ['<b>', 'magic', 7] }, rb, { 'seven-sins-3d-clima': '1', 'sb-token': 'x', __proto__: 'y', 'seven-sins-3d-map-v6': 'm'.repeat(30000) }); rb = r.revisao;
let s = (await como('authenticated', B, 'select public.carregar_save() r')).rows[0].r.save; const txt = JSON.stringify(s);
ok('HTML e campos estranhos saem', r.ok && !/[<>]|admin|papel|sb-token/.test(txt) && s.dados.playerName === '' && !s.extras['seven-sins-3d-map-v6'], txt.slice(0, 300));
await passa(B, 90); r = await salva(B, base({ questStep: 1, lixo: 'x'.repeat(40000) }), rb); ok('save gigante recusado', r.motivo === 'formato', JSON.stringify(r));
for (const n of ['null', '[]', '"x"', '5']) { const q = await como('authenticated', B, `select public.salvar_save($1::jsonb,'{}',$2) r`, [n, rb]); ok('dados ' + n, q.rows?.[0].r.ok === false, JSON.stringify(q)); }
await passa(B, 1); r = await salva(B, cheio, rb); ok('copia o save completo de outra conta', !r.ok, JSON.stringify(r));
s = (await como('authenticated', B, 'select public.carregar_save() r')).rows[0].r.save; ok('conta B só vê a dela', s.dados.questStep === 1);
// recomeçar não pode virar porta para importar de novo
await db.exec('delete from jogo.ritmo'); r = (await como('authenticated', B, 'select public.recomecar_save($1) r', [rb])).rows[0].r; ok('recomeça', r.ok); rb = r.revisao; await tenta('importa depois de recomeçar', cheio, 'etapa_depressa', 30);
// limites
await db.exec('delete from jogo.ritmo'); let barrou = false; for (let i = 0; i < 16; i++) { const q = await salva(B, base({ questStep: 0 }), rb); if (q.ok) rb = q.revisao; if (q.motivo === 'devagar') barrou = true; } ok('rajada barrada', barrou);
await db.exec(`select set_config('request.method','POST',false), set_config('request.headers','{"cf-connecting-ip":"1.2.3.4","x-forwarded-for":"9.9.9.9"}',false)`);
barrou = false; for (let i = 0; i < 260 && !barrou; i++) barrou = /Muitos pedidos/.test((await como('anon', null, 'select porta.antes_do_pedido()')).erro || ''); ok('limite por endereço', barrou);
await db.exec(`update jogo.perfil set bloqueado = true where user_id='${B}'`); ok('conta bloqueada', (await como('authenticated', B, 'select public.carregar_save()')).erro); await db.exec(`update jogo.perfil set bloqueado = false`);
ok('apagar exige entrada recente', (await como('authenticated', B, 'select public.apagar_minha_conta() r', [], { amr: [{ method: 'password', timestamp: 1000 }] })).rows[0].r.motivo === 'entre_de_novo');
r = (await como('authenticated', B, 'select public.apagar_minha_conta() r', [], { amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) }] })); ok('apaga a própria conta', r.rows?.[0].r.ok, JSON.stringify(r));
ok('nada da conta sobra e a outra fica', (await db.query(`select (select count(*) from jogo.save) a, (select count(*) from jogo.recusa) b, (select count(*) from auth.users) c`)).rows.every(q => +q.a === 1 && +q.b === 0 && +q.c === 1));

// ---- Mod 476: antitrapaça. Primeiro quem NÃO pode ser punido, depois quem deve.
const um = async (q, a = []) => (await db.query(q, a)).rows[0]; let nu = 0;
const novo = async () => { const u = '00000000-0000-4000-9000-' + String(++nu).padStart(12, '0'); await db.query('insert into auth.users values ($1)', [u]); return u; };
const conta = async (u, q = 'public.minha_conta()', a = []) => { await db.exec('delete from jogo.ritmo'); const x = await como('authenticated', u, 'select ' + q + ' r', a); return x.erro ? { erro: x.erro } : x.rows[0].r; };
const presa = async u => (await conta(u)).suspensao, sinais = async u => +(await um('select count(*) n from jogo.indicio where user_id=$1', [u])).n;
/** Anda o relógio de uma conta: tudo dela fica mais velho. */
const anda = async (u, t) => { for (const [tb, cs] of [['save', ['atualizado_em']], ['indicio', ['quando']], ['suspensao', ['inicio', 'fim']]]) await db.exec(`update jogo.${tb} set ${cs.map(c => `${c} = ${c} - interval '${t}'`).join(', ')} where user_id = '${u}'`); await db.exec('delete from jogo.ritmo'); };
const inicia = async (o = {}) => { const u = await novo(), q = await salva(u, base({ questStep: 1, coins: 5, ...o }), null); if (!q.ok) ruins.push('inicia ' + JSON.stringify(q)); return { u, rev: q.revisao }; };
const manda = async (c, o, t = '90 seconds') => { await anda(c.u, t); const q = await salva(c.u, base({ questStep: 1, coins: 5, ...o }), c.rev); if (q.ok) c.rev = q.revisao; return q; };
await db.exec('update jogo.regra set contas_min = 1000'); // cada caso isolado; o disjuntor tem o teste dele
ok('a jornada honesta inteira não deixa nenhum indício', await sinais(A) === 0 && !(await presa(A)));
{ const c = await inicia(); for (const [n, o] of [['aparelho atrasado', { questStep: 0 }], ['outro aparelho muito na frente', { ...cheio }], ['conquista com estatística perdida (Mod 474)', { achievementsClaimed: ['dunas'] }], ['item novo que o servidor ainda não conhece', { owned: ['espada-nova'] }], ['item uma etapa antes', { questStep: 7, owned: ['aurora'] }], ['vitórias demais', { stats: { kills: 99999 } }], ['um Bispo a mais', { bishopsDefeated: 1 }]]) { const q = await manda(c, o, n.includes('outro aparelho') ? '1 second' : '90 seconds'); ok('inocente recusado sem indício: ' + n, q.ok === false && !q.suspensao, JSON.stringify(q)); }
  for (const x of [null, 5, 'x', []]) await salva(c.u, x, c.rev); ok('nada disso conta', await sinais(c.u) === 0 && !(await presa(c.u)), String(await sinais(c.u))); }
{ const c = await inicia(); for (let i = 0; i < 60; i++) await manda(c, { owned: ['celeste'] }, '3 hours'); ok('o mesmo save estragado, repetido por uma semana, vale um', await sinais(c.u) === 1 && !(await presa(c.u)));
  for (let i = 0; i < 5; i++) await manda(c, { coins: 900000 + i, xp: 900000 }, '2 hours'); ok('defeito de prêmio (moedas e XP juntos) mais save estragado não pune', !(await presa(c.u))); }
{ const u = await novo(), q = await salva(u, { ...cheio, admin: true, coins: 999999, xp: 999999 }, null); ok('trazer progresso antigo para a conta nova nunca conta', await sinais(u) === 0, JSON.stringify(q)); }
{ const c = await inicia(); await manda(c, { owned: ['celeste'] }); await manda(c, { bishopsDefeated: 4 }); await manda(c, { coins: 999999 }); ok('três tipos de uma vez só (menos de 10 minutos) não pune', await sinais(c.u) === 3 && !(await presa(c.u))); }
{ const c = await inicia(); await manda(c, { owned: ['celeste'] }); await manda(c, { bishopsDefeated: 4 }, '5 days'); await manda(c, { coins: 999999 }, '5 days'); ok('três tipos espalhados em semanas diferentes não pune', !(await presa(c.u))); }
{ const c = await inicia(); await anda(c.u, '90 seconds'); await db.exec('alter table jogo.indicio rename to quebrado'); const q = await salva(c.u, base({ questStep: 1, coins: 999999 }), c.rev); await db.exec('alter table jogo.quebrado rename to indicio'); ok('detector quebrado não atrapalha o save nem pune', q.ok && !(await presa(c.u)), JSON.stringify(q)); }
{ const c = await inicia(); await db.query("update jogo.perfil set papel='adm' where user_id=$1", [c.u]); await conta(c.u, 'public.virar_adm()'); ok('o criador nunca é suspenso', !(await presa(c.u))); await db.query("update jogo.perfil set papel='jogador' where user_id=$1", [c.u]); }
// trapaceiro
const dias = s => Math.round(s.falta / 86400);
{ const c = await inicia(); await manda(c, { owned: ['celeste'] }, '20 minutes'); await manda(c, { bishopsDefeated: 4 }, '20 minutes'); ok('dois tipos ainda não pune', !(await presa(c.u))); const q = await manda(c, { coins: 999999 }, '20 minutes');
  ok('três tipos em momentos separados: 1 dia', q.ok && q.suspensao?.nivel === 1 && dias(q.suspensao) === 1, JSON.stringify(q)); const antes = await um('select revisao, dados from jogo.save where user_id=$1', [c.u]);
  for (const f of ['public.carregar_save()', "public.salvar_save('{}','{}',2)", 'public.recomecar_save(2)']) ok('suspensa: ' + f, (await conta(c.u, f)).motivo === 'suspensa'); ok('o progresso fica intacto', JSON.stringify(antes) === JSON.stringify(await um('select revisao, dados from jogo.save where user_id=$1', [c.u])));
  await anda(c.u, '25 hours'); ok('acaba sozinha', !(await presa(c.u)) && (await conta(c.u, 'public.carregar_save()')).ok); await manda(c, { owned: ['celeste'] }, '1 hour'); await manda(c, { bishopsDefeated: 4 }, '1 hour'); await manda(c, { coins: 999999 }, '1 hour'); ok('o mesmo save velho depois da pena não pune de novo', !(await presa(c.u))); }
{ const u = await novo(), vistos = []; for (let i = 0; i < 7; i++) { const q = await conta(u, 'public.dar_moedas(999)'); vistos.push(q.suspensao ? dias(q.suspensao) : 0); await conta(u, 'public.virar_adm()'); await anda(u, (vistos.at(-1) + 1) + ' days'); }
  ok('a escada cresce: 1, 7, 30, 90, 180, 365 e para em 1 ano', vistos.join() === '1,7,30,90,180,365,365', vistos.join()); await anda(u, '366 days'); ok('um ano limpo volta para 1 dia', dias((await conta(u, 'public.dar_moedas(1)')).suspensao) === 1); }
{ // contestação e perdão
  const u = await novo(), g = await novo(); await conta(g); await db.query("update jogo.perfil set papel='adm' where user_id=$1", [g]); const s = (await conta(u, 'public.virar_adm()')).suspensao;
  ok('contestação curta', (await conta(u, "public.contestar_suspensao('oi')")).motivo === 'texto_curto'); ok('contesta', (await conta(u, "public.contestar_suspensao('Foi meu irmão <b>mexendo</b>')")).ok); ok('contesta uma vez', (await conta(u, "public.contestar_suspensao('de novo, por favor')")).ok === false);
  for (const f of ['public.adm_suspensoes()', `public.adm_perdoa(${s.id})`]) ok('jogador usa ' + f, (await conta(u, f)).erro); const l = await conta(g, 'public.adm_suspensoes()'); ok('o criador vê a contestação primeiro, sem e-mail', l.lista[0].id === s.id && /irmão/.test(l.lista[0].contestacao) && !/@/.test(JSON.stringify(l)), JSON.stringify(l.lista[0]));
  ok('perdoa', (await conta(g, `public.adm_perdoa(${s.id})`)).ok && !(await presa(u))); ok('perdoada não conta: a próxima ainda é de 1 dia', dias((await conta(u, 'public.dar_moedas(1)')).suspensao) === 1);
  ok('anônimo não chama nada novo', (await Promise.all(['public.dar_moedas(1)', 'public.virar_adm()', "public.contestar_suspensao('xxxxxxxxxxxx')", 'public.adm_suspensoes()', 'public.adm_perdoa(1)', 'jogo.salvar_base(null,null,null)'].map(f => como('anon', null, 'select ' + f)))).every(x => x.erro)); for (const f of ['jogo.salvar_base(null,null,null)', "jogo.aponta(null,'valores','x','x')", 'jogo.suspensa(null)']) ok('por dentro fechado: ' + f, (await conta(u, f)).erro); for (const t of ['regra', 'suspensao', 'indicio']) ok('jogo.' + t + ' fechada', (await como('authenticated', u, 'select * from jogo.' + t)).erro && (await como('authenticated', u, 'delete from jogo.' + t)).erro); }
{ // disjuntor: defeito nosso atingindo várias contas
  await db.exec("delete from jogo.indicio; delete from jogo.suspensao; update jogo.regra set contas_min = 3 where tipo = 'indicio'"); const cs = []; for (let i = 0; i < 4; i++) cs.push(await inicia());
  await manda(cs[0], { bishopsDefeated: 4 }, '20 minutes'); await manda(cs[0], { owned: ['celeste'] }, '20 minutes'); await manda(cs[0], { coins: 999999 }, '20 minutes'); ok('antes do disjuntor a primeira conta foi suspensa', !!(await presa(cs[0].u)));
  for (const c of cs.slice(1, 3)) await manda(c, { coins: 999999 }); ok('três contas na mesma regra: a regra desliga e a suspensão cai', !(await presa(cs[0].u)) && (await um("select ativa from jogo.regra where motivo='valores'")).ativa === false);
  const q = await manda(cs[3], { coins: 999999 }); ok('regra desligada continua cortando a trapaça', q.ok && q.moedas < 3000 && !q.suspensao, JSON.stringify(q)); }
console.log(`${bons} barreiras certas, ${ruins.length} erradas`); for (const x of ruins) console.log(' ✗', x.slice(0, 420)); process.exitCode = ruins.length ? 1 : 0;
