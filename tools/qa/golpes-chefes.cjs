'use strict';
/* B3 — Golpe de chefe que encosta e não dá dano.
   Uso (com o servidor local de pé):  node tools/qa/golpes-chefes.cjs [--chefes bishop1,greed] [--rep 2] [--headed]
   Para cada dimensão (Bispos 1–4 e Ganância) abre a luta de teste, põe o chefe parado de frente para o herói a
   1,2 / 1,6 / 2,0 / 2,4 m e manda cada golpe corpo a corpo. Mede o dano no herói com a janela de dano antiga (±0,1 s
   em volta do golpe) e com a janela tirada do traço da lâmina (Mod 432). Grava docs/galaxia1/auditoria/golpes-chefes.json. */
const fs = require('node:fs'), path = require('node:path');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(process.env.FERRAMENTAS || 'C:/Users/Paulo henrique/Projetos/_ferramentas-jogo', 'node_modules/playwright'))); }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const base = String(arg('base', 'http://localhost:4175')).replace(/\/$/, ''), rep = +arg('rep', 2);
const chefes = String(arg('chefes', 'bishop1,bishop2,bishop3,bishop4,greed')).split(',');
const DIST = [1.2, 1.6, 2.0, 2.4];

(async () => {
  const browser = await chromium.launch({ headless: !arg('headed', false), args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--enable-unsafe-swiftshader'] });
  const rel = { data: new Date().toISOString(), distancias: DIST, chefes: {} };
  for (const key of chefes) {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const erros = []; page.on('pageerror', e => erros.push(e.message));
    try {
      await page.goto(base + '/mundo-3d-prototype.html?debug3d=1&adm=1&testeDimensao=' + key, { waitUntil: 'domcontentloaded', timeout: 120000 });
      await page.waitForFunction(() => !!window.SevenSinsDebug3D, null, { timeout: 120000 });
      try { await page.getByText('ENTRAR', { exact: true }).first().click({ timeout: 30000 }); } catch {}
      // espera o chefe existir e a carta VS sumir (clica para pular)
      const t0 = Date.now(); let ok = false;
      while (Date.now() - t0 < 120000) {
        ok = await page.evaluate(() => { const D = SevenSinsDebug3D, s = D.squadRaw(), a = s && s.actors.find(x => x.alive && x.T?.boss); const st = D.dimState(); return !!(a && st.battle?.active && !st.vs); });
        if (ok) break; await page.getByText('ENTRAR NA LUTA', { exact: true }).first().click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(1500);
      }
      if (!ok) throw new Error('luta não começou');
      await page.waitForTimeout(2500);
      if (arg('luta', false)) { // luta de verdade (IA livre), herói parado: cada janela de golpe com distância e resultado
        const r = await page.evaluate(async ([secs, antigo, reagir]) => {
          const D = SevenSinsDebug3D, s = D.squadRaw(), a = s.actors.find(x => x.alive && x.T?.boss), P = D.ctx().player.position, ev = [], ev0 = s.event; if (antigo) s.hitWindow = null; // --antigo: janela fixa de antes do Mod 432
          window.__vxLog = [];
          s.event = (k, p) => { if ((k === 'meleeHit' || k === 'meleeMiss') && p.actor) { const b = p.actor; ev.push({ k: k.slice(5), mv: p.move || b.act?.move?.id || b.act?.nm?.id, n: p.n, res: p.result, why: p.why, err: p.err, yaw: +(Math.atan2(P.x - b.x, P.z - b.z) - b.yaw).toFixed(2), d: +Math.hypot(b.x - P.x, b.z - P.z).toFixed(2), dy: +(b.y - P.y).toFixed(2), t: +s.time.toFixed(2) }); } return ev0.call(s, k, p); };
          const reac = { tries: 0, ok: 0, dashTries: 0, dashOk: 0, falhas: [] }; let seen = 0;
          // Mod 444: "volta ao lugar" — distância entre o quadril do corpo e a posição lógica do chefe, por golpe (o maior valor)
          const { scene, THREE } = D.ctx(), desvio = {}, pa = new THREE.Vector3(); let hip = null, vivo = true;
          (function amostra() { if (!vivo) return; if (!hip) { let best = 1e9; scene.traverse(o => { if (!o.isBone || !/hips$/i.test(o.name)) return; let q = o; while (q) { if (q === D.ctx().player) return; q = q.parent; } o.getWorldPosition(pa); const d = Math.hypot(pa.x - a.x, pa.z - a.z); if (d < best && d < 1) { best = d; hip = o; } }); }
            const m = a.act?.move?.id || a.act?.nm?.id; if (hip && m && a.act.type === 'melee' && a.act.t > .15) { hip.getWorldPosition(pa); desvio[m] = Math.max(desvio[m] || 0, +Math.hypot(pa.x - a.x, pa.z - a.z).toFixed(2)); } requestAnimationFrame(amostra); })();
          const t0 = performance.now(); while (performance.now() - t0 < secs * 1000) { D.heroHeal?.(); await new Promise(r => setTimeout(r, reagir ? 50 : 500));
            if (reagir && window.__vxLog.length > seen) { const hurt = window.__vxLog.slice(seen).some(x => x.res === true); seen = window.__vxLog.length; /* --reagir (B4): logo depois de levar o golpe, tenta atacar ou esquivar */
              if (hurt) { await new Promise(r => setTimeout(r, 90)); const c0 = D.heroState().clip, atk = reac.tries <= reac.dashTries; D.combatAction(atk ? 'attack' : 'dash'); await new Promise(r => setTimeout(r, 80)); const h = D.heroState();
                if (atk) { reac.tries++; if (/Prota302_/.test(h.clip) && h.clip !== c0) reac.ok++; else reac.falhas.push('golpe ' + c0 + '>' + h.clip); } else { reac.dashTries++; if (h.dash > 0 || /dash/i.test(h.clip)) reac.dashOk++; else reac.falhas.push('dash ' + h.clip); }
                await new Promise(r => setTimeout(r, 700)); seen = window.__vxLog.length; } } }
          vivo = false; s.event = ev0; return { kind: a.kind, desvio, ev, reac: reagir ? reac : null, bd: a.bd?.stats || null, dano: window.__vxLog.map(x => ({ k: x.kind, mv: x.move, res: x.res, inv: x.inv })) };
        }, [+arg('segundos', 45), !!arg('antigo', false), !!arg('reagir', false)]);
        rel.chefes[key] = { ...r, erros }; const miss = r.ev.filter(e => e.k === 'Miss'), perto = miss.filter(e => e.d < 1.6);
        console.log(key, r.kind, 'janelas', r.ev.length, 'acertos', r.ev.filter(e => e.k === 'Hit').length, 'erros', miss.length, 'erros a <1,6 m', perto.length, 'contatos', JSON.stringify(r.dano.reduce((o, x) => (o[x.res] = (o[x.res] || 0) + 1, o), {})), 'reacao', JSON.stringify(r.reac), 'diretor', JSON.stringify(r.bd && { dash: r.bd.dash, chase: r.bd.chase, kite: r.bd.kite, evade: r.bd.evade, power: r.bd.power, leap: r.bd.leap, dashLeap: r.bd.dashLeap || 0, maxString: r.bd.maxString }), JSON.stringify(perto.slice(0, 6)));
        console.log('   desvio do corpo (m):', JSON.stringify(r.desvio));
        await page.close(); fs.writeFileSync(path.join(__dirname, '..', '..', 'docs/galaxia1/auditoria/golpes-chefes.json'), JSON.stringify(rel, null, 1)); continue;
      }
      const r = await page.evaluate(async ({ DIST, rep }) => {
        const D = SevenSinsDebug3D, s = D.squadRaw(), a = s.actors.find(x => x.alive && x.T?.boss), P = D.ctx().player.position;
        const { BOSS_MOVES } = await import('/boss-choreography3d.js'), moves = (BOSS_MOVES[a.kind] || []).filter(m => m.hits?.length);
        const wait = ms => new Promise(r => setTimeout(r, ms)), saved = s.hitWindow, out = {};
        for (const m of moves) {
          out[m.id] = { antes: [], depois: [], janela: null, falhas: [] };
          for (const modo of ['antes', 'depois']) {
            s.hitWindow = modo === 'antes' ? null : saved;
            for (const d of DIST) {
              let n = 0;
              for (let k = 0; k < rep; k++) {
                a.hp = Math.max(a.hp, a.maxHp ? a.maxHp * .9 : a.hp); // não deixa a fase mudar no meio do teste
                D.squadPose(a.id, P.x, P.z + d, Math.PI, true); await wait(120);
                window.__vxLog = []; const ev = []; const ev0 = s.event; s.event = (k, p) => { if (k === 'meleeHit' || k === 'meleeMiss') ev.push(k[5] + (p.result ? ':' + p.result : '')); return ev0.call(s, k, p); };
                const got = D.bossAttack(m.id); if (got !== m.id) { s.event = ev0; out[m.id].falhas.push(modo + ' ' + d + ': não começou (' + got + ')'); continue; }
                const hp0 = D.squadState().hero; await wait(m.duration / (m.rate || 1) * 1000 + 300); s.event = ev0;
                if (D.squadState().hero < hp0) n++; else out[m.id].falhas.push(modo + ' ' + d + ': ' + (ev.join(',') || 'sem janela') + ' log=' + window.__vxLog.map(x => x.res).join(',') + ' heroi=' + [P.x, P.z].map(v => v.toFixed(1)) + ' hp=' + hp0);
              }
              out[m.id][modo].push(n + '/' + rep);
            }
          }
          s.hitWindow = saved; out[m.id].janela = s.hitWindow ? m.hits.map((_, n) => s.hitWindow(a, m, n)?.map(v => +v.toFixed(2))) : null;
        }
        return { kind: a.kind, golpes: out };
      }, { DIST, rep });
      rel.chefes[key] = { ...r, erros };
      console.log(key, r.kind, JSON.stringify(Object.fromEntries(Object.entries(r.golpes).map(([k, v]) => [k, v.antes.join(' ') + ' → ' + v.depois.join(' ')]))));
    } catch (e) { rel.chefes[key] = { erro: String(e.message || e), erros }; console.log(key, 'ERRO', e.message); }
    await page.close();
    fs.writeFileSync(path.join(__dirname, '..', '..', 'docs/galaxia1/auditoria/golpes-chefes.json'), JSON.stringify(rel, null, 1));
  }
  await browser.close();
})();
