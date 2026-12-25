/**
 * Mod 474 — tenta burlar as regras do servidor num Postgres local (PGlite), sem tocar no projeto de verdade.
 * Uso: node tools/seguranca/ataque-local.mjs   (precisa de @electric-sql/pglite; PGLITE_DIR aponta a pasta do pacote)
 */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { monta } from './monta-migracao.mjs';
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
if (fs.readFileSync(new URL('20261225030000_contas_e_save.sql', PASTA), 'utf8').replace(/\r\n/g, '\n') !== monta()) console.log('aviso: a primeira migração não bate com as regras atuais do jogo (faça uma migração nova)');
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
const base = (o = {}) => ({ version: 6, act1Rev: 2, questStep: 0, coins: 0, xp: 0, playerName: 'José', owned: [], stats: { kills: 0 }, achievementsClaimed: [], bishopsDefeated: 0, ...o });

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
  for (const l of linhas.filter(l => l.step === e)) { const r = l.perfil ? killReward(l.perfil) : { xp: 0, gold: 0 }; est.xp += r.xp * l.n + (l.xp || 0); est.coins += r.gold * l.n + (l.ouro || 0); kills += l.n; }
  if (e === 1) est.coins += 8; if (e % 3 === 2) est.coins += 12; est.stats = { kills }; est.questStep = e;
  est.bishopsDefeated = (e >= 8) + (e >= 14) + (e >= 20) + (e >= 24);
  const nivel = (await import('../../progression3d.js')).levelFromXp(est.xp);
  for (const i of SHOP_ITEMS) if (!tem.has(i.id) && e >= i.step && nivel >= i.level && est.coins >= i.cost && (!i.requires || tem.has(i.requires))) { tem.add(i.id); est.coins -= i.cost; }
  est.owned = [...tem]; if (rev) await passa(A, 90);
  const r = await salva(A, est, rev, { 'seven-sins-hearts': '{"hearts":5}' }); if (!r.ok) { ruins.push('honesto parou na etapa ' + e + ' ' + JSON.stringify(r)); break; }
  if (r.moedas !== est.coins || r.xp !== est.xp) cortado++; rev = r.revisao;
}
ok('honesto chega ao fim', est.questStep === 35 && tem.size === SHOP_ITEMS.length, tem.size + ' itens'); ok('honesto nunca é cortado', cortado === 0, String(cortado));
const cheio = structuredClone(est);

// ---- trapaças na conta B
let r = await salva(B, base({ questStep: 1, coins: 5 }), null); ok('começo aceito', r.ok, JSON.stringify(r)); let rb = r.revisao;
const tenta = async (nome, d, motivo, s = 90, rv = rb) => { await passa(B, s); const q = await salva(B, d, rv); ok(nome, q.ok === false && q.motivo === motivo, JSON.stringify(q)); };
await tenta('pula para o fim', base({ questStep: 35 }), 'etapa_depressa', 60); await tenta('volta etapa', base({ questStep: 0 }), 'etapa_volta');
await tenta('espada antes da hora', base({ questStep: 1, owned: ['celeste'] }), 'item_proibido'); await tenta('item inventado', base({ questStep: 1, owned: ['espada-deus'] }), 'item_proibido');
await tenta('melhoria sem a base', base({ questStep: 1, owned: ['magic_plus'] }), 'item_proibido'); await tenta('conquista falsa', base({ questStep: 1, achievementsClaimed: ['dunas'] }), 'conquista_falsa');
await tenta('Bispo falso', base({ questStep: 1, bishopsDefeated: 4 }), 'bispo_falso'); await tenta('vitórias demais', base({ questStep: 1, stats: { kills: 9999 } }), 'vitorias_demais');
await tenta('casaco cedo', base({ questStep: 1, coatOwned: true }), 'item_proibido'); await tenta('revisão velha', base({ questStep: 1 }), 'outro_aparelho', 90, 999); await tenta('revisão vazia', base({ questStep: 1 }), 'outro_aparelho', 90, null);
await tenta('nível baixo para a compra', base({ questStep: 5, owned: ['magic2'], xp: 0 }), 'nivel_baixo');
await passa(B, 90); r = await salva(B, base({ questStep: 1, coins: 999999, xp: 999999 }), rb); ok('moedas e XP infinitos são cortados', r.ok && r.moedas < 120 && r.xp < 330, JSON.stringify(r)); rb = r.revisao;
for (const [n, v] of [['texto', '"9"'], ['1e400', '1e400'], ['negativo', '-50'], ['quebrado', '1.9'], ['lista', '[9]'], ['objeto', '{"a":1}']]) { await passa(B, 90); const q = await como('authenticated', B, `select public.salvar_save(jsonb_set($1::jsonb,'{coins}',$2::jsonb),'{}',$3) r`, [JSON.stringify(base({ questStep: 1, xp: 999 })), v, rb]); const w = q.rows?.[0].r; ok('moeda em ' + n, w && w.ok && w.moedas >= 0 && w.moedas < 120, JSON.stringify(q)); if (w?.ok) rb = w.revisao; }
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
console.log(`${bons} barreiras certas, ${ruins.length} erradas`); for (const x of ruins) console.log(' ✗', x.slice(0, 420)); process.exitCode = ruins.length ? 1 : 0;
