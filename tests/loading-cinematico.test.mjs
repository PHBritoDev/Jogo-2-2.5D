// Mod 375 — abertura cinematográfica: fluxo em etapas (boot → planetas → abertura → mundo), prontidão real do mundo,
// marcha refinada (olhos, armas, ritmo) e o Campo da Última Guerra. Contratos de código + comportamento do fluxo.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createGameFlow, STEPS } from '../game-flow.js';

const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = rd('mundo-3d-prototype.html'), loader = rd('mod181-loader.js'), cine = rd('loading-cinematic3d.js'), kit = rd('loading-kit3d.js'), battle = rd('loading-battle3d.js'), fx = rd('loading-fx3d.js'), world = rd('mundo-3d-prototype.js'), flowSrc = rd('game-flow.js');
const glb = f => { const b = fs.readFileSync(new URL('../' + f, import.meta.url)); const n = b.readUInt32LE(12); return { size: b.length, json: JSON.parse(b.subarray(20, 20 + n).toString('utf8')) }; };
const bootMarkup = html.slice(html.indexOf('<div id="loading"'), html.indexOf('<div id="cine"'));
const cineMarkup = html.slice(html.indexOf('<div id="cine"'), html.indexOf('<script type="importmap">'));

/* DOM mínimo para exercitar o fluxo real (sem navegador) */
function fakeDoc() {
  const els = {}; const el = id => els[id] || (els[id] = { id, hidden: id === 'cine' || id === 'cine-enter', dataset: { state: 'idle' }, style: {}, textContent: '', attrs: {}, classes: new Set(),
    classList: { add(c) { els[id].classes.add(c); }, contains(c) { return els[id].classes.has(c); }, remove(c) { els[id].classes.delete(c); } },
    setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; }, focus() {} });
  return { els, getElementById: el };
}
const ev = (type, key) => ({ type, key, preventDefault() {} });

test('etapas explícitas (Mod 377): boot → planets → world → (diálogo com Deus) → cinematic', () => {
  assert.deepEqual([...STEPS], ['boot', 'planets', 'world', 'cinematic']);
  assert.ok(!/setTimeout|setInterval/.test(flowSrc), 'o fluxo não adivinha tempo');
});

test('a abertura NÃO roda no boot: o HTML só cria o fluxo; a cena é importada pela etapa cinematic', () => {
  assert.ok(!/import\('\.\/loading-cinematic3d\.js[^)]*\)\.then/.test(html), 'nenhum start direto da abertura no boot');
  assert.match(html, /import\('\.\/game-flow\.js\?v='\+encodeURIComponent\(meta\.BUILD\)\)/);
  assert.match(html, /loadCinematic:\(\)=>import\('\.\/loading-cinematic3d\.js\?v='\+encodeURIComponent\(meta\.BUILD\)\)/);
  const i = html.indexOf("import('./game-flow.js"), j = html.indexOf("await import('./mod181-loader.js"); assert.ok(i > 0 && j > i, 'o fluxo nasce antes do loader');
  assert.match(html.slice(i, j), /catch\(e\)\{console\.warn\('\[fluxo\]/, 'sem o fluxo, o carregamento clássico continua');
  assert.match(world, /window\.__sinsFlow\.planets\(\)/, 'o mundo avisa quando a tela dos planetas/portão está montada');
});

test('boot discreto e #cine com HUD próprio, convite oculto até o READY', () => {
  for (const id of ['loading-state', 'loading-progress', 'loading-progress-fill', 'loading-percent', 'loading-progress-label', 'loading-error', 'load-retry', 'loading-copy', 'loading-version']) assert.match(bootMarkup, new RegExp('id="' + id + '"'), id);
  assert.ok(!/meta\.DESCRIPTION/.test(html)); assert.ok(!bootMarkup.includes('cine-enter'));
  for (const id of ['cine-runner-lane', 'cine-progress', 'cine-progress-fill', 'cine-percent', 'cine-state', 'cine-version']) assert.match(cineMarkup, new RegExp('id="' + id + '"'), id);
  assert.match(cineMarkup, /<div id="cine" hidden/); assert.match(cineMarkup, /id="cine-enter"[^>]*hidden>TOQUE NA TELA PARA ENTRAR/);
  assert.match(html, /#cine\.cine-leaving\{opacity:0;visibility:hidden/);
});

function memStore() { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), m }; }
test('fluxo (comportamento, Mod 377): ENTRAR vai ao jogo; a abertura só após o diálogo com Deus, uma única vez; READY + toque segue', () => {
  const doc = fakeDoc(), storage = memStore(); let loads = 0, starts = 0, cont = 0, after = 0;
  const flow = createGameFlow({ doc, storage, params: new URLSearchParams(''), webdriver: false, loadCinematic: () => { loads++; return Promise.resolve({ startLoadingCinematic: () => { starts++; return {}; } }); } });
  assert.equal(flow.active, true); assert.equal(flow.step, 'boot');
  assert.equal(flow.enter(() => cont++), false); assert.equal(cont, 1, 'antes dos planetas, a continuação original roda direto'); cont = 0;
  assert.equal(flow.planets(), true); assert.equal(flow.step, 'planets'); assert.ok(doc.els.loading.classes.has('boot-done')); assert.equal(loads, 1, 'pré-carrega a abertura nos planetas');
  flow.setProgress(40, 'X'); flow.setProgress(20); assert.equal(flow.progress, 40, 'progresso nunca regride');
  // ENTRAR: segue para o JOGO — sem abertura; enquanto o mundo não está pronto, o boot mostra o progresso real
  assert.equal(flow.enter(() => cont++), true); assert.equal(flow.step, 'world'); assert.equal(doc.getElementById('cine').hidden, true, 'nada de abertura ao entrar'); assert.equal(cont, 0); assert.ok(!doc.els.loading.classes.has('boot-done'), 'boot volta a mostrar o progresso');
  flow.worldReady(); assert.equal(cont, 1, 'mundo pronto: o jogo começa (sem toque extra)'); assert.ok(doc.els.loading.classes.has('boot-done'));
  // o jogador conclui o diálogo com Deus → abertura (uma vez)
  assert.equal(flow.opening(() => after++), true); assert.equal(flow.step, 'cinematic'); assert.equal(doc.els.cine.hidden, false); assert.equal(storage.getItem('seven-sins-3d-abertura-vista'), '1');
  assert.equal(doc.els.cine.dataset.state, 'ready', 'mundo já pronto: o convite aparece'); assert.equal(flow.go(ev('keydown', 'a')), false); assert.equal(flow.go(ev('pointerup')), false, 'sem pointerdown na abertura pronta');
  flow.arm(ev('pointerdown')); assert.equal(flow.go(ev('pointerup')), true); assert.equal(after, 1); assert.equal(flow.step, 'world'); assert.ok(doc.els.cine.classes.has('cine-leaving'));
  assert.equal(flow.go(ev('keydown', 'Enter')), false); assert.equal(after, 1, 'entrada única');
  assert.equal(flow.openingSeen, false, 'Mod 388: a abertura toca toda vez que se entra no jogo');
  // portão do primeiro acesso: segue ao céu quando os modelos do céu ficam prontos, sem esperar o mundo
  const f2 = createGameFlow({ doc: fakeDoc(), storage: memStore(), params: new URLSearchParams(''), webdriver: false, loadCinematic: () => Promise.resolve(null) }); f2.planets(); let heaven = 0, res;
  f2.enter(() => heaven++, new Promise(r => (res = r)), { needWorld: false }); assert.equal(heaven, 0); res(); return Promise.resolve().then(() => Promise.resolve()).then(() => assert.equal(heaven, 1, 'céu (Deus) começa sem a abertura'));
});

test('fluxo: prontidão extra (céu do prólogo) precisa resolver; automação entra sozinha na abertura só sem ?loadinggate', async () => {
  const doc = fakeDoc(); let res, cont = 0, after = 0; const extra = new Promise(r => (res = r));
  const f = createGameFlow({ doc, storage: memStore(), params: new URLSearchParams('loadingcine=1'), webdriver: true }); f.planets(); f.enter(() => cont++, extra); f.worldReady();
  assert.equal(cont, 0, 'espera o extra'); res(); await extra; await null; assert.equal(cont, 1, 'extra + mundo prontos: segue');
  f.opening(() => after++); assert.equal(after, 1, 'automação: auto-entrada após o READY real da abertura');
  const g = createGameFlow({ doc: fakeDoc(), params: new URLSearchParams(''), webdriver: true }); assert.equal(g.active, false, 'automação sem ?loadingcine mantém o fluxo clássico');
  const h = createGameFlow({ doc: fakeDoc(), storage: memStore(), params: new URLSearchParams('loadingcine=1&loadinggate=1'), webdriver: true }); h.planets(); h.enter(() => {}); h.worldReady(); let c2 = 0; h.opening(() => c2++); assert.equal(c2, 0, '?loadinggate: só entra com toque');
});

test('prontidão real do mundo: texturas enviadas em fatias, shaders compilados e aquecimento fatiado ANTES do READY', () => {
  assert.match(world, /player\.userData\.ready=true;finishWorldPrep\(\);/);
  const f = world.slice(world.indexOf('function finishWorldPrep(){'), world.indexOf('function precompileWorld(){'));
  assert.match(f, /renderer\.initTexture\(list\[i\]\)/); assert.match(f, /budget=cineOn\(\)\?4:8;while\(i<list\.length&&performance\.now\(\)-s<budget\)/, 'fatias de ~8 ms (4 ms, uma por quadro, com a abertura na tela)');
  assert.match(f, /worldTextures\(\)\.filter\(t=>t\.version>0&&pending\(t\)\)/, 'texturas que chegam durante o envio entram na fila');
  assert.match(f, /precompileWorld\(\)/); assert.match(f, /Promise\.resolve\(warmJourneyPrograms\(\)\)\.then/); assert.match(f, /flow\.worldReady\(\)/);
  const w = world.slice(world.indexOf('function warmJourneyPrograms(){'), world.indexOf('function save3DProgress(){'));
  assert.match(w, /renderer\.setScissor\(0,0,1,1\)/); assert.match(w, /chunks\.push\(new Set\(list\.slice\(i,i\+CH\)\)\)/, 'aquecimento por grupos'); assert.match(w, /yieldNext\(next\)/, 'cede a vez entre fatias');
  assert.match(loader, /if \(window\.__sinsFlow\) window\.__sinsFlow\.setProgress\(percent, stateLabel\);/);
  assert.match(loader, /Math\.min\(90, Math\.round\(count \/ maximum \* 90\)\)/, 'módulos valem até 90%');
});

test('a cena só LÊ o progresso e sai só quando o jogador entrou; descarte completo', () => {
  assert.ok(!/setAttribute\('aria-valuenow'|progress-fill|setProgress\(/.test(cine), 'a cena nunca escreve progresso');
  assert.match(cine, /host\.classList\.contains\('cine-leaving'\) \|\| host\.hidden/);
  for (const k of ['cancelAnimationFrame(raf)', 'ro.disconnect()', 'mo.disconnect()', 'uncacheRoot', 'renderer.dispose()', 'forceContextLoss', 'canvas.remove()', 'battle.dispose()']) assert.ok(cine.includes(k), k);
  assert.match(cine, /document\.hidden/); assert.match(battle, /dispose\(\) \{ try \{ judge\.dispose\(\); \}/);
});

test('rostos: SÓ olhos, poucas assinaturas distintas e assimétricas; nenhuma boca, dente, lábio ou sangue', () => {
  for (const src of [cine, kit, battle, fx]) {
    assert.ok(!/GRIN_F|grinM|uStreak|function bleed|dropMat|splatMat|headPiece|decapit|perfuracao/.test(src), 'sistemas de sorriso/sangue/vinhetas antigas removidos');
  }
  const E = kit.slice(kit.indexOf('export const EYES'), kit.indexOf('};', kit.indexOf('export const EYES')));
  const row = id => E.split('\n').find(l => l.trim().startsWith(id + ':')) || '';
  assert.equal((row('ganancia').match(/shape: 0/g) || []).length, 2, 'Ganância: duas fendas curtas');
  assert.match(row('ganancia'), /dy: \.0016.*dy: -\.0008/, 'fendas assimétricas');
  assert.equal((row('bispo1').match(/shape:/g) || []).length, 1, 'VHAZRAEL: um único olho'); assert.match(row('bispo1'), /shape: 2/);
  assert.match(row('bispo3'), /shape: 1.*pulse: 1.*shape: 1.*pulse: 1/, "ZAR'KHAEL: núcleos pequenos com pulso sutil");
  assert.match(row('bispo2'), /shape: 3/); assert.match(row('bispo4'), /\[\]/, 'VÉRAXION: olhos escuros');
  assert.match(kit, /halo=exp\(-max\(d,0\.\)\*9\.\)\*\.22/, 'halo curto (sem feixe/LED)');
  assert.ok(!/spikyOrb/.test(cine), 'sem o orbe do VÉRAXION');
});

test('armas: poses de carregar distintas por IK de dois ossos (arrasto, nuca, ombro com lâmina para baixo, machado pesado)', () => {
  const src = cine.slice(cine.indexOf('export const CAST'), cine.indexOf('];', cine.indexOf('export const CAST')));
  const row = id => src.split('\n').find(l => l.includes(`id: '${id}'`)) || '';
  assert.match(row('ganancia'), /weapons: \[\['greedA', 'yoke'\], \['greedB', 'drag'\]\]/);
  assert.match(row('bispo1'), /weapons: \[\['throne', 'bone'\]\]/); assert.match(row('bispo2'), /weapons: \[\['axe', 'port'\]\]/);
  assert.match(row('bispo3'), /weapons: \[\['scythe', 'shoulder'\]\]/); assert.match(row('bispo4'), /weapons: \[\]/);
  assert.match(kit, /export function twoBoneIK\(/); assert.match(cine, /if \(tipY\(w, cG, cQ, yG\) > \.012\) lo = th; else hi = th;/, 'ponta rente ao chão por bisseção');
  assert.match(cine, /scrape\.add\(w\.tipWorld/, 'contato com o chão sincronizado (sulco + centelhas)');
  assert.match(cine, /cB\.set\(0, -1, 0\)\.addScaledVector\(B\.Rt, \.85\)/, "ZAR'KHAEL: lâmina para baixo");
  assert.match(kit, /LaminaEnergia\|Nucleo\|Halo/, 'FX do machado ocultos na silhueta'); assert.match(kit, /ext = bb\.max\.y - bb\.min\.y/, 'escala pela extensão do cabo');
});

test('marcha lenta e pesada: chão, cenários e passada pelo mesmo fator (sem moonwalk); formação mais espaçada', () => {
  assert.match(cine, /export const MARCH_SPEED = \.72/);
  assert.match(cine, /a\.walk\.timeScale = clamp\(MARCH_SPEED \/ Math\.max\(\.2, a\.natural\), \.3, 1\.5\) \* state\.vk/);
  assert.match(kit, /export function strideSpeed\(/, 'clipes "no lugar": velocidade do pé apoiado'); assert.match(cine, /walk\.userData\.natural \* a\.unit/, 'convertida para metros pela escala do modelo');
  assert.match(cine, /state\.V = MARCH_SPEED \* state\.vk; state\.scroll \+= state\.V \* dt/); assert.match(cine, /travel = \(state\.scroll - S\.s0\)/, 'cenários integrados ao chão');
  const xs = [...cine.matchAll(/id: '(\w+)'.*?x: (-?[\d.]+), z: (-?[\d.]+)/g)].map(m => [m[1], +m[2], +m[3]]);
  const g = xs.find(r => r[0] === 'ganancia'); assert.deepEqual(g.slice(1), [0, 0], 'Ganância no centro');
  for (const [id, x] of xs) if (id !== 'ganancia') assert.ok(Math.abs(x) >= 1.9, id + ' afastado');
});

test('Mod 377 — execução: arrasto ATRÁS, antecipação, um corte, cabeça em arco físico, a Ganância segue andando, sem fumaça nem sangue', () => {
  assert.match(cine, /export const VIGNETTE = \{ id: 'execucao', who: 'ganancia', at: 7\.6, approach: 2\.3, windup: 2\.35, cut: 3\.2, cutDur: \.16, resume: 3\.55, fall: 3\.62, end: 7\.4 \}/);
  assert.match(cine, /function marchFactor\(mt\)/); assert.match(cine, /play\(n, 'Alert'/, 'o adulto está vivo e alerta'); assert.match(cine, /play\(n, 'falling_down'/);
  assert.match(cine, /const hor = cHor\.copy\(B\.F\)\.multiplyScalar\(-1\)\.addScaledVector\(B\.Lt, \.3\)/, 'foice arrastada atrás (não de lado)');
  assert.match(cine, /function swingPose\(a, w, B, yG\)/); assert.match(cine, /function detachHead\(n, cutDir\)/); assert.match(cine, /o\.getVertexPosition\(i, hv\)/, 'a cabeça é a malha real do adulto');
  assert.match(cine, /function stepHead\(dt, scroll\)/); assert.match(cine, /HEAD\.v\.y -= 9\.8 \* dt/); assert.match(cine, /VG\.hs = \.08/, 'hit-stop seletivo no contato');
  assert.match(cine, /for \(const c of curtains\) c\.visible = false; flare\.visible = false;/, 'sem fumaça escondendo a ação');
  assert.match(cine, /!\(a\.exec && a\.exec\.x > \.05\)/, 'centelhas só enquanto a lâmina raspa o chão');
});

test('Campo da Última Guerra (Mod 377): cinco confrontos em ondas + final; ultimates ORIGINAIS na duração nativa; VFX do jogo real', () => {
  const len = +battle.match(/export const BATTLE_LEN = ([\d.]+)/)[1]; assert.ok(len >= 90 && len <= 130, 'duração ' + len);
  const ids = [...battle.matchAll(/\{ id: '(\w+)', from: ([\d.]+), to: ([\w.]+)/g)].map(m => m[1]);
  assert.deepEqual(ids, ['revelacao', 'vhazrael', 'vorgazhek', 'zarkhael', 'veraxion', 'ganancia', 'final'], 'os quatro Bispos e a Ganância lutam contra ondas');
  for (const f of ['vhazrael-judgment-vfx3d.js', 'vorgazhek-ultimate3d.js', 'vorgazhek-cosmic-sword3d.js', 'zarkhael-six-seals-ultimate3d.js', 'zarkhael-six-seals-vfx3d.js', 'greed-ultimate-corona3d.js', 'loading-waves3d.js', 'slash-vfx3d.js']) assert.ok(battle.includes(`imp('./${f}')`), f);
  assert.match(battle, /makeJudgmentSeal\(/); assert.match(battle, /createCosmicUlt\(\{ U: COSMIC_U/); assert.match(battle, /createZarkhaelSixSeals\(\{ U: SEALS_U \}\)/); assert.match(battle, /createCorona\(T, field/);
  assert.match(battle, /const COSMIC_U = \{ \.\.\.cosmicM\.COSMIC_ULT, whiteAt: 99 \}/, 'Espada Cósmica nativa, sem branco de tela cheia');
  assert.match(battle, /const SEALS_U = sealsM\.ZARK_ULT;/, 'Seis Selos nativos (sem compressão)');
  assert.doesNotMatch(battle, /smears\.fire|explosions\.burst/, 'sem os arcos/explosões genéricos da cinemática na batalha');
  assert.match(battle, /slash\.sample\(key, _v, _v2, \{ style, gain/, 'rastro do golpe real (base/ponta da arma)'); assert.match(battle, /const NPC_STYLE = \{ sword: 'prota', spear: 'dash' \}/);
  assert.match(battle, /export const TITLE = 'A Batalha Contra\\nos 7 Pecados Capitais'/); assert.match(fx, /export function createTitle/);
  assert.match(cine, /import\('\.\/loading-battle3d\.js' \+ VQ\)/, 'batalha carregada depois do elenco');
});

test('NPCs: pool fixo (maior teto + margem), 3 famílias de aura; derrota com colapso e poeira escura (sem sangue nem corpos)', () => {
  assert.match(battle, /export const NPC_BUDGET = 14;/); assert.equal((battle.match(/const AURAS = \[([^\]]+)\]/)[1].split(',')).length, 3);
  assert.match(battle, /\{ npc: true, dissolve: true, src: first\.gltf, clone: true, mill: false, textured \}/, 'clones do mesmo soldado (Mod 438: texturizado)');
  assert.match(kit, /if\(dn3<th\) discard;/, 'o corpo se desfaz pela borda'); assert.match(battle, /defeated: 'falling_down'/);
  assert.match(battle, /npcsActive: B\.active/, 'telemetria de NPCs ativos'); assert.match(battle, /poeira ESCURA/);
});

test('explosões em camadas e pools fixos (núcleo curto, massas turbulentas, filamentos, fumaça, brasas; flash reduzível)', () => {
  for (const k of ['CORE_F', 'FIRE_F', 'RAY_F', 'SMOKE_F', 'uFlashMax', 'InstancedMesh']) assert.ok(fx.includes(k), k);
  assert.match(fx, /reduceFlash \? \.45 : 1/); assert.match(cine, /createExplosions\(T, scene, \{ pool: low \? 4 : 6, low, reduceFlash: reduced/);
});

test('silhuetas derivadas dos GLBs reais: sem textura, com os clipes usados; fase II com asas; orçamento total', () => {
  const need = { 'ganancia-silhueta.glb': ['Walking', 'Idle_14', 'Triple_Combo_Attack', 'Weapon_Combo'], 'ganancia2-silhueta.glb': ['Arise'], 'bispo1-silhueta.glb': ['Walking', 'Axe_Spin_Attack', 'mage_soell_cast_7'],
    'bispo2-silhueta.glb': ['Walking', 'Double_Blade_Spin', 'Attack'], 'bispo3-silhueta.glb': ['Walking', 'Weapon_Combo', 'Skill_03'], 'bispo4-silhueta.glb': ['Walking', 'Idle_14'], 'npc-adulto-silhueta.glb': ['Walking', 'falling_down', 'Running', 'Alert', 'Regular_Jump', 'Arise'] };
  let total = 0;
  for (const [f, clips] of Object.entries(need)) { const { size, json } = glb('assets/loading/' + f); total += size;
    assert.equal((json.images || []).length, 0, f + ' sem imagens'); assert.equal((json.skins || []).length, 1, f + ' com esqueleto');
    const names = (json.animations || []).map(a => a.name); for (const c of clips) assert.ok(names.includes(c), f + ' tem ' + c); }
  assert.ok(total < 6 * 1024 * 1024, 'elenco + fase II + NPC abaixo de 6 MB');
  assert.ok(!/(NewGanancia1|NewGanancia2|VHAZRAEL|NewBispo[234]|NewBispo2_Otimizado)\.glb/.test(cine + battle), 'não baixa os GLBs completos');
  assert.ok(!/(import\(|from )[^;\n]*(greed-runtime3d|mundo-3d-prototype|enemy1-squad-runtime3d)/.test(cine + battle), 'não importa o runtime do jogo');
});

test('lua: reaproveita o Lua.glb do mundo (mesma URL, sem segundo sistema de céu)', () => {
  assert.match(cine, /'\.\/Lua\.glb\?v=mod181-moon'/); assert.match(world, /'\.\/Lua\.glb\?v=mod181-moon'/);
});

test('MOD 385: a abertura cobre o carregamento — começa no toque do planeta, elenco pré-baixado no boot, céu no 1º quadro', async () => {
  // o toque no planeta abre a abertura na hora (não espera o mundo ficar pronto)
  assert.match(world, /if\(!ADM_MODE&&heavenSeen&&flow\.active&&!flow\.openingSeen&&flow\.step==='planets'\)flow\.opening\(go\);else flow\.enter\(go\);/);
  assert.match(world, /window\.__sinsFlow\.step==='cinematic'\)\)\{const parado=clock\.getDelta\(\);[^{}]*return;\}/, 'o mundo não desenha por trás da abertura');
  assert.match(html, /window\.__sinsFlow=flow;try\{flow\.prefetch\(\);\}catch\(_\)\{\}/);
  assert.match(html, /#cine\.lc-live \.lc-canvas\{opacity:1\}|#cine\.lc-ready \.lc-canvas,#cine\.lc-live \.lc-canvas\{opacity:1\}/);
  assert.match(cine, /host\.classList\.add\('lc-live'\)/); assert.match(cine, /globalThis\.__cinePrefetch\.get\(def\.file\)/);
  // prefetch real: só para quem ainda verá a abertura, as 5 silhuetas do elenco, com a versão da build
  const urls = [], saved = globalThis.fetch; globalThis.fetch = (u, o) => { urls.push([u, o && o.priority]); return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(4)) }); };
  try {
    delete globalThis.__cinePrefetch;
    const store = memStore(); const f = createGameFlow({ doc: fakeDoc(), storage: store, params: new URLSearchParams(''), webdriver: false, build: 'b1' });
    assert.equal(f.prefetch(), true); assert.equal(urls.length, 5); assert.ok(urls.every(([u, p]) => /^assets\/loading\/.+-silhueta\.glb\?v=b1$/.test(u) && p === 'high'));
    assert.ok((await globalThis.__cinePrefetch.get('bispo4-silhueta.glb')) instanceof ArrayBuffer);
    delete globalThis.__cinePrefetch; store.setItem('seven-sins-3d-abertura-vista', '1');
    const g = createGameFlow({ doc: fakeDoc(), storage: store, params: new URLSearchParams(''), webdriver: false });
    assert.equal(g.openingSeen, false, 'Mod 388: mesmo quem já viu volta a ver (e pré-baixa o elenco)');
    // a abertura aberta direto da etapa dos planetas espera o mundo para o READY e entra uma única vez
    const store2 = memStore(), d = fakeDoc(); const h = createGameFlow({ doc: d, storage: store2, params: new URLSearchParams(''), webdriver: false });
    h.planets(); let went = 0; assert.equal(h.opening(() => went++), true); assert.equal(h.step, 'cinematic'); assert.equal(d.els.cine.hidden, false);
    assert.notEqual(d.els.cine.dataset.state, 'ready', 'sem READY antes do mundo'); h.worldReady(); assert.equal(d.els.cine.dataset.state, 'ready');
    h.arm(); assert.equal(h.go({ type: 'pointerup', preventDefault() {} }), true); assert.equal(went, 1); assert.equal(h.step, 'world');
  } finally { globalThis.fetch = saved; delete globalThis.__cinePrefetch; }
});
