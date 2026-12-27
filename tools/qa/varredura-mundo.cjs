'use strict';
/* A1 — Varredura do mundo inteiro.
   Uso (com o servidor local do jogo de pé):
     node tools/qa/varredura-mundo.cjs [--base http://localhost:4175] [--atos ato1,ato3] [--fotos 4] [--headed]
   Para cada ato: salta para o ponto da história, percorre as rotas a cada ~70 m e as grades dos lugares centrais
   com tools/qa/varredura-mundo-pagina.js e grava em docs/galaxia1/auditoria/:
     varredura.json (tudo), VARREDURA.md (contagens por área e lista) e fotos/ (os piores casos de cada tipo). */
const fs = require('node:fs'), path = require('node:path');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(process.env.FERRAMENTAS || 'C:/Users/Paulo henrique/Projetos/_ferramentas-jogo', 'node_modules/playwright'))); }

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const base = String(arg('base', 'http://localhost:4175')).replace(/\/$/, ''), only = arg('atos', ''), shots = +arg('fotos', 4);
const root = path.resolve(__dirname, '..', '..'), out = path.join(root, 'docs/galaxia1/auditoria'), fotos = path.join(out, 'fotos');
fs.mkdirSync(fotos, { recursive: true });
const PESO = { 'parede-invisivel': d => d.pontos, flutuando: d => d.quanto * Math.max(1, d.tam[0] * d.tam[2]), 'sem-colisao': d => d.tam[1] * Math.max(d.tam[0], d.tam[2]) * (d.livre || 1), afundado: d => d.quanto, enterrado: d => d.quanto, fresta: d => d.quanto };

(async () => {
  const browser = await chromium.launch({ headless: !arg('headed', false), args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const erros = []; page.on('pageerror', e => erros.push(e.message));
  await page.goto(base + '/mundo-3d-prototype.html?debug3d=1&adm=1', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => !!window.SevenSinsDebug3D, null, { timeout: 120000 });
  const entrar = page.getByText('ENTRAR', { exact: true }); try { await entrar.first().click({ timeout: 30000 }); } catch {}
  await page.waitForTimeout(8000);
  await page.evaluate(require('node:fs').readFileSync(path.join(__dirname, 'varredura-mundo-pagina.js'), 'utf8') + ';0') /* a trava de conteúdo (Mod 474) não deixa injetar <script> */;
  const acts = (await page.evaluate(() => __varredura.plan())).filter(a => !only || only.split(',').includes(a.id));
  const rel = { data: new Date().toISOString(), base, atos: [], erros };
  for (const a of acts) {
    const t0 = Date.now(); const j = await page.evaluate(x => __varredura.jump(x), a.jump);
    const tiles = [];
    for (const [i, t] of a.tiles.entries()) {
      try { tiles.push(await page.evaluate(q => __varredura.tile(q), { ...t, r: 36, step: 1.5 })); }
      catch (e) { tiles.push({ ...t, erro: String(e.message || e).slice(0, 200), defeitos: [] }); }
      if (i % 10 === 0) process.stdout.write(a.id + ' ' + i + '/' + a.tiles.length + '\r');
    }
    // une repetidos (quadros se sobrepõem): mesmo tipo a menos de 1,5 m
    const all = []; for (const t of tiles) for (const d of t.defeitos) if (!all.some(u => u.tipo === d.tipo && Math.hypot(u.x - d.x, u.z - d.z) < 1.5)) all.push(d);
    const porTipo = {}; for (const d of all) (porTipo[d.tipo] ||= []).push(d);
    for (const [tipo, l] of Object.entries(porTipo)) {
      l.sort((p, q) => (PESO[tipo] || (() => 0))(q) - (PESO[tipo] || (() => 0))(p));
      for (const [k, d] of l.slice(0, shots).entries()) {
        const file = `${a.id}-${tipo}-${k + 1}.jpg`;
        await page.evaluate(d => { const D = SevenSinsDebug3D, a = Math.atan2(d.z % 7 || 1, d.x % 5 || 1), y = d.y + Math.max(1, (d.tam?.[1] || 2) * .5);
          D.teleport(d.x + Math.cos(a) * 3, d.z + Math.sin(a) * 3, undefined, d.y); D.freeCam([d.x + Math.cos(a) * 9, y + 4.5, d.z + Math.sin(a) * 9, d.x, y, d.z]); }, d);
        await page.evaluate(async () => { try { SevenSinsDebug3D.skipStory(); } catch {} for (let k = 0; k < 8; k++) { let hit = false; for (const b of document.querySelectorAll('button')) if (b.offsetParent && /^(FECHAR|CONTINUAR)/.test(b.textContent.trim())) { b.click(); hit = true; } if (!hit) break; await __varredura.frames(4); } await __varredura.frames(45); });
        await page.screenshot({ path: path.join(fotos, file), type: 'jpeg', quality: 70 }); d.foto = 'fotos/' + file;
      }
    }
    await page.evaluate(() => SevenSinsDebug3D.freeCam(null));
    rel.atos.push({ id: a.id, nome: a.nome, salto: j, quadros: tiles.length, segundos: Math.round((Date.now() - t0) / 1000), contagem: Object.fromEntries(Object.entries(porTipo).map(([k, l]) => [k, l.length])), defeitos: all, falhas: tiles.filter(t => t.erro).map(t => ({ x: t.x, z: t.z, erro: t.erro })) });
    console.log(a.id, JSON.stringify(rel.atos.at(-1).contagem), rel.atos.at(-1).segundos + ' s');
    fs.writeFileSync(path.join(out, 'varredura.json'), JSON.stringify(rel, null, 1));
  }
  fs.writeFileSync(path.join(out, 'varredura.json'), JSON.stringify(rel, null, 1));
  const TIPOS = ['parede-invisivel', 'flutuando', 'sem-colisao', 'afundado', 'enterrado', 'fresta'];
  let md = `# Varredura A1 — ${rel.data.slice(0, 10)}\n\nGerado por \`node tools/qa/varredura-mundo.cjs\`. Cada ato é visitado no ponto da história; rotas a cada ~70 m e grades nos lugares centrais (raio 36 m por quadro).\n\n| Área | Quadros | ${TIPOS.join(' | ')} |\n|---|---|${TIPOS.map(() => '---').join('|')}|\n`;
  for (const a of rel.atos) md += `| ${a.nome} | ${a.quadros} | ${TIPOS.map(t => a.contagem[t] || 0).join(' | ')} |\n`;
  md += `\nO que cada tipo quer dizer: **parede-invisivel** = ponto que bloqueia o herói sem nada visível do joelho à cabeça; **flutuando** = peça com a base acima do chão sem encostar em nada; **sem-colisao** = peça alta que o herói atravessa (árvore: só o tronco conta); **afundado/enterrado** = peça pequena mais da metade abaixo do chão / sumida; **fresta** = céu visto por baixo do horizonte.\n`;
  for (const a of rel.atos) {
    md += `\n## ${a.nome}\n`;
    for (const t of TIPOS) { const l = a.defeitos.filter(d => d.tipo === t); if (!l.length) continue; md += `\n**${t}** (${l.length})\n\n`;
      for (const d of l.slice(0, 25)) md += `- (${d.x}, ${d.y}, ${d.z})${d.quanto !== undefined ? ' · ' + d.quanto + ' m' : ''}${d.pontos ? ' · ' + d.pontos + ' pontos · ' + d.motivo : ''}${d.tam ? ' · ' + d.tam.join('×') + ' m' : ''} · ${String(d.nome).slice(0, 80)}${d.foto ? ` · [foto](${d.foto})` : ''}\n`;
      if (l.length > 25) md += `- … mais ${l.length - 25} no varredura.json\n`; }
    if (a.falhas.length) md += `\nQuadros que falharam: ${a.falhas.length}\n`;
  }
  if (erros.length) md += `\n## Erros da página\n\n${[...new Set(erros)].slice(0, 20).map(e => '- ' + e).join('\n')}\n`;
  fs.writeFileSync(path.join(out, 'VARREDURA.md'), md);
  await browser.close();
  console.log('ok →', path.relative(root, out));
})().catch(e => { console.error(e); process.exit(1); });
