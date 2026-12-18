'use strict';
/* C2 — IA dos Demônios 1–4. Mede o que cada demônio FAZ numa luta real contra um herói com estilo roteirizado.
   Uso (servidor local de pé):  node tools/qa/ia-demonios.cjs [--demonios 1,2,3,4] [--segundos 40] [--headed]
   Para cada laboratório (?testeEnemyN) deixa UM demônio da espécie, e o herói alterna 4 estilos de 10 s:
   parado · pressiona atacando · recua (kite) · esquiva lateral. Conta por demônio: golpes (e o maior combo seguido),
   dashes (perseguir/flanquear/esquiva), saltos e golpes aéreos, poderes, defesa/escudo, recuos e ataques recuando.
   Grava docs/galaxia1/auditoria/ia-demonios.json. */
const fs = require('node:fs'), path = require('node:path');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(process.env.FERRAMENTAS || 'C:/Users/Paulo henrique/Projetos/_ferramentas-jogo', 'node_modules/playwright'))); }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const base = String(arg('base', 'http://localhost:4175')).replace(/\/$/, '');
const demonios = String(arg('demonios', '1,2,3,4')).split(',');
const secs = +arg('segundos', 40), semDiretor = !!arg('sem-diretor', false);

(async () => {
  const browser = await chromium.launch({ headless: !arg('headed', false), args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--enable-unsafe-swiftshader'] });
  const rel = { data: new Date().toISOString(), segundos: secs, demonios: {} };
  for (const n of demonios) {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const erros = []; page.on('pageerror', e => erros.push(e.message));
    try {
      await page.goto(base + '/mundo-3d-prototype.html?debug3d=1&adm=1&testeEnemy' + n, { waitUntil: 'domcontentloaded', timeout: 120000 });
      await page.waitForFunction(() => !!window.SevenSinsDebug3D, null, { timeout: 120000 });
      try { await page.getByText('ENTRAR', { exact: true }).first().click({ timeout: 30000 }); } catch {}
      const t0 = Date.now(); let ok = false;
      while (Date.now() - t0 < 120000) { ok = await page.evaluate(() => { const s = SevenSinsDebug3D.squadRaw(); return !!(s && s.actors.some(a => a.alive)); }); if (ok) break; await page.evaluate(m => SevenSinsDebug3D.squadLab(m), { 1: 'combate', 2: 'e3', 3: 'x3', 4: 'y3' }[n]).catch(() => {}); /* o ENTRAR pode fechar o laboratório aberto antes dele: reabre no modo da espécie */ await page.waitForTimeout(2500); }
      if (!ok) throw new Error('laboratório não abriu');
      // o laboratório pode reiniciar logo depois de abrir (rig termina de carregar): espera ficar estável
      for (let k = 0; k < 20; k++) { await page.waitForTimeout(1500); const st = await page.evaluate(() => { const s = SevenSinsDebug3D.squadRaw(); return s ? s.actors.filter(a => a.alive).map(a => a.kind).join(',') : ''; }); if (st && k >= 2) break; }
      const r = await page.evaluate(async ([secs, semDiretor]) => {
        const D = SevenSinsDebug3D, s = D.squadRaw(), P = D.ctx().player.position, live = s.actors.filter(a => a.alive);
        const a = live.find(x => !x.T.boss) || live[0]; a.home = { x: a.x, z: a.z }; a.T = { ...a.T, leash: 999 }; /* laboratório: sem voltar para casa no meio da medição */ for (const o of live) if (o !== a) D.squadPose(o.id, P.x + 40, P.z + 40, 0, true);
        a.hp = a.maxHp; D.squadPose(a.id, P.x, P.z - 6, 0, false); s.directorOff = semDiretor; const dano = { parado: 0, pressiona: 0, recua: 0, esquiva: 0 };
        const c = { golpes: 0, acertos: 0, comboMax: 0, dash: 0, dashTatico: 0, esquiva: 0, salto: 0, aereo: 0, poder: 0, poderes: {}, defesa: 0, escudo: 0, recuoAtacando: 0, ev: {} };
        let chain = 0, lastHitT = -9; const ev0 = s.event;
        s.event = (k, p) => { if (p?.actor === a) { c.ev[k] = (c.ev[k] || 0) + 1;
            if (k === 'windup') c.golpes++;
            if (k === 'meleeHit') { c.acertos++; chain = s.time - lastHitT < 1.3 ? chain + 1 : 1; lastHitT = s.time; c.comboMax = Math.max(c.comboMax, chain); if (a.airY > .3) c.aereo++; }
            if (k === 'dashStart') c.dashTatico++; if (k === 'dodge') c.esquiva++; if (k === 'jump' || k === 'leap') c.salto++; if (k === 'leapStrike') c.aereo++;
            if (k === 'guard') c.defesa++; if (k === 'shield') c.escudo++;
            if (k === 'cast' || k === 'counterCast') { c.poder++; const id = p.skill || k; c.poderes[id] = (c.poderes[id] || 0) + 1; } }
          return ev0.call(s, k, p); };
        const keyset = (k, v) => window.dispatchEvent(new KeyboardEvent(v ? 'keydown' : 'keyup', { key: k }));
        const modos = { parado: 0, pressiona: 0, recua: 0, esquiva: 0 }, intents = {}; let prevX = a.x, prevZ = a.z;
        const t0 = performance.now(); let i = 0;
        while (performance.now() - t0 < secs * 1000) {
          const el = (performance.now() - t0) / 1000, style = ['parado', 'pressiona', 'recua', 'esquiva'][Math.floor(el / 10) % 4]; modos[style]++;
          { const h = D.squadState().hero; if (window.__hp !== undefined && h < window.__hp) dano[style] += window.__hp - h; } D.heroHeal?.(); window.__hp = D.squadState().hero; if (a.hp < a.maxHp * .3) a.hp = a.maxHp;
          const dx = a.x - P.x, dz = a.z - P.z, d = Math.hypot(dx, dz) || 1;
          if (style === 'pressiona' && i % 3 === 0) { if (d > 2.2) D.placeAt?.(P.x + dx / d * .6, P.y, P.z + dz / d * .6, Math.atan2(dx, dz)); D.combatAction('attack'); }
          if (style === 'recua' && d < 9) D.placeAt?.(P.x - dx / d * .35, P.y, P.z - dz / d * .35, Math.atan2(dx, dz));
          if (style === 'esquiva' && i % 8 === 0) D.combatAction('dash');
          const mode = a.act ? 'ato:' + a.act.type : (a.intent?.mode || '-'); intents[mode] = (intents[mode] || 0) + 1;
          // ataque recuando: golpe/poder começado enquanto se afasta do herói
          const away = ((a.x - prevX) * dx + (a.z - prevZ) * dz) / d; if (a.act && (a.act.token === 'melee' || a.act.token === 'spell') && a.act.t < .12 && away > .02) c.recuoAtacando++;
          prevX = a.x; prevZ = a.z; i++;
          await new Promise(r => setTimeout(r, 100));
        }
        const acts = {}; s.event = ev0; return { kind: a.kind, ...c, dano: Object.fromEntries(Object.entries(dano).map(([k, v]) => [k, Math.round(v)])), intents, dd: a.dd?.stats || null };
      }, [secs, semDiretor]);
      rel.demonios['Demonio' + n] = { ...r, erros };
      console.log('Demonio' + n, r.kind, JSON.stringify({ golpes: r.golpes, acertos: r.acertos, comboMax: r.comboMax, dashTatico: r.dashTatico, esquiva: r.esquiva, salto: r.salto, aereo: r.aereo, poder: r.poder, poderes: r.poderes, defesa: r.defesa, escudo: r.escudo, recuoAtacando: r.recuoAtacando, dano: r.dano, dd: r.dd }));
    } catch (e) { rel.demonios['Demonio' + n] = { erro: String(e.message || e), erros }; console.log('Demonio' + n, 'ERRO', e.message); }
    await page.close();
    fs.writeFileSync(path.join(__dirname, '..', '..', semDiretor ? 'docs/galaxia1/auditoria/ia-demonios-antes.json' : 'docs/galaxia1/auditoria/ia-demonios.json'), JSON.stringify(rel, null, 1));
  }
  await browser.close();
})();
