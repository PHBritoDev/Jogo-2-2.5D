/* Mod 474 — a conta no jogo de verdade, no navegador, contra as regras do servidor rodando num Postgres local (PGlite).
   Uso: NODE_PATH=<ferramentas>/node_modules node tools/seguranca/navegador.cjs <porta> <pasta das fotos> */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const PORTA = process.argv[2] || 4174, OUT = process.argv[3] || 'visual-lab-results/conta', RAIZ = path.resolve(__dirname, '../..');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { PGlite } = await import(pathToFileURL(path.join(path.dirname(require.resolve('@electric-sql/pglite')), 'index.js')).href); const db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin; create role authenticator login noinherit; create schema auth; grant usage on schema auth to anon, authenticated; create table auth.users (id uuid primary key);
  create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$; create function auth.uid() returns uuid language sql stable as $$ select nullif(auth.jwt()->>'sub', '')::uuid $$; grant usage on schema public to anon, authenticated;`);
  for (const f of fs.readdirSync(RAIZ + '/supabase/migrations').sort()) await db.exec(fs.readFileSync(RAIZ + '/supabase/migrations/' + f, 'utf8'));
  const ID = '00000000-0000-4000-8000-0000000000aa'; await db.exec(`insert into auth.users values ('${ID}')`);
  const erros = [], bons = [], chamadas = []; const ok = (n, v, x = '') => (v ? bons : erros).push(n + (v ? '' : ' → ' + JSON.stringify(x).slice(0, 300)));
  const b = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  async function aparelho(op) {
    const c = await b.newContext(op); await c.addInitScript(() => { window.__testaConta = true; });
    await c.route('https://gmrejeyrvxtgwolbdbkb.supabase.co/**', async r => {
      const q = r.request(), u = new URL(q.url()), cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }; if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      const j = (s, o) => r.fulfill({ status: s, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }); let d = {}; try { d = q.postDataJSON() || {}; } catch (_) {} chamadas.push(u.pathname.split('/').pop());
      if (u.pathname.endsWith('/token')) return d.password === 'certa12345' || d.refresh_token ? j(200, { access_token: 'at', refresh_token: 'rt' + Math.random(), expires_in: 3600, user: { id: ID, email: 'heroi@teste.test' } }) : j(400, { error_code: 'invalid_credentials' });
      if (u.pathname.endsWith('/signup')) return j(200, { id: ID }); if (u.pathname.includes('/auth/')) return j(200, {});
      const fn = u.pathname.split('/').pop(), args = Object.keys(d);
      try { const x = await db.transaction(async t => { await t.query(`select set_config('request.jwt.claims',$1,true)`, [JSON.stringify({ sub: ID, role: 'authenticated' })]); await t.exec('set local role authenticated'); return (await t.query(`select public.${fn}(${args.map((a, i) => a + ' => $' + (i + 1) + (a === 'p_revisao' ? '::bigint' : '::jsonb')).join(',')}) r`, args.map(a => a === 'p_revisao' ? d[a] : JSON.stringify(d[a])))).rows[0].r; }); return j(200, x); } catch (e) { return j(403, { message: e.message }); }
    });
    const p = await c.newPage(); p.on('pageerror', e => erros.push('erro de página: ' + e.message)); p.on('console', m => { const t = m.text(); if (/Content Security Policy|Refused to/i.test(t)) erros.push('CSP: ' + t.slice(0, 260)); }); return { c, p };
  }
  const URL0 = `http://127.0.0.1:${PORTA}/mundo-3d-prototype.html?loadingcine=1&loadinggate=1&noloadingcine=1&galaxias=`.replace('&galaxias=', '');
  const save = o => ({ version: 6, act1Rev: 2, questStep: 1, coins: 10, xp: 30, playerName: 'Davi', awakeningSeen: true, actCardSeen: true, owned: [], stats: {}, ...o });
  const planta = (p, o) => p.addInitScript(o => { if (!sessionStorage.plantado) { sessionStorage.plantado = 1; localStorage.setItem('seven-sins-3d-prologo-ceu', '1'); localStorage.setItem('seven-sins-3d-graphics', 'low'); if (o) localStorage.setItem('sevenSins3DCampaignV6', JSON.stringify(o)); } }, o);
  const pronta = p => p.waitForFunction(() => window.__conta, null, { timeout: 60000 });
  const lixo = () => db.exec(`delete from jogo.ritmo; update jogo.save set atualizado_em = now() - interval '5 minutes'`);
  try {
    const A = await aparelho({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true }); await planta(A.p, save({ coins: 99999 })); await A.p.goto(URL0); await pronta(A.p);
    await A.p.evaluate(() => window.__conta.abre()); await A.p.screenshot({ path: OUT + '/1-entrar-celular.png', timeout: 90000 });
    await A.p.fill('#conta-painel input[type=email]', 'heroi@teste.test'); await A.p.fill('#conta-painel input[type=password]', 'errada12345'); await A.p.click('#conta-painel button.forte'); await A.p.waitForFunction(() => /não conferem/.test(document.querySelector('#conta-painel .aviso').textContent)); bons.push('senha errada avisa');
    await A.p.fill('#conta-painel input[type=password]', 'curta1'); await A.p.click('#conta-painel .linha button:nth-child(2)'); ok('senha curta barrada', /10 caracteres/.test(await A.p.textContent('#conta-painel .aviso')));
    await A.p.fill('#conta-painel input[type=password]', 'certa12345'); await A.p.click('#conta-painel button.forte'); await A.p.waitForFunction(() => /salvo/i.test(document.querySelector('#conta-painel .aviso')?.textContent || ''), null, { timeout: 20000 }); await A.p.screenshot({ path: OUT + '/2-dentro-celular.png', timeout: 90000 });
    let s = (await db.query('select moedas, etapa from jogo.save')).rows[0]; ok('moeda falsa cortada no primeiro envio', s.moedas <= 102, s);
    ok('jogo recebeu o corte', (await A.p.evaluate(() => JSON.parse(localStorage.getItem('sevenSins3DCampaignV6')).coins)) <= 102);
    // editar o save no navegador e recarregar
    await lixo(); await A.p.evaluate(() => { const k = 'sevenSins3DCampaignV6', d = JSON.parse(localStorage.getItem(k)); d.questStep = 30; d.owned = ['celeste']; d.coins = 5000; localStorage.setItem(k, JSON.stringify(d)); });
    const q = await A.p.evaluate(() => window.__conta.sinc.grava({ ja: true })); s = (await db.query('select moedas, etapa, dados from jogo.save')).rows[0]; ok('save editado é recusado', q !== 'salvo' && s.etapa === 1, [q, s.etapa]);
    await A.c.close();
    // outro aparelho, com jogo próprio: pergunta e troca
    await lixo(); const B = await aparelho({ viewport: { width: 1366, height: 768 } }); await planta(B.p, save({ playerName: 'Outro', coins: 3, xp: 5 })); await B.p.goto(URL0); await pronta(B.p);
    await B.p.evaluate(() => window.__conta.abre()); await B.p.screenshot({ path: OUT + '/3-entrar-pc.png', timeout: 90000 }); await B.p.fill('#conta-painel input[type=email]', 'heroi@teste.test'); await B.p.fill('#conta-painel input[type=password]', 'certa12345'); await B.p.click('#conta-painel button.forte'); await B.p.waitForSelector('#conta-painel .saves', { timeout: 20000 }); await B.p.screenshot({ path: OUT + '/4-escolha-pc.png', timeout: 90000 });
    await Promise.all([B.p.waitForNavigation({ timeout: 30000 }), B.p.click('#conta-painel .saves button:nth-child(1)')]); await pronta(B.p); ok('veio o jogo da conta', (await B.p.evaluate(() => JSON.parse(localStorage.getItem('sevenSins3DCampaignV6')).playerName)) === 'Davi');
    await B.p.waitForFunction(() => document.getElementById('loading')?.classList.contains('hidden') || document.querySelector('#galaxy-screen'), null, { timeout: 90000 }); await B.p.waitForTimeout(2500); await B.p.screenshot({ path: OUT + '/5-menu-pc.png', timeout: 90000 }); await B.c.close();
  } catch (e) { erros.push('parou: ' + e.message.slice(0, 400)); }
  await b.close(); console.log(`${bons.length} certos, ${erros.length} errados; chamadas: ${[...new Set(chamadas)].join(', ')}`); for (const e of [...new Set(erros)].slice(0, 15)) console.log(' ✗', e); process.exit(erros.length ? 1 : 0);
})();
