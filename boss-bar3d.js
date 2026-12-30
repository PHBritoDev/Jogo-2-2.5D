/* Mod 442 — C9: barra de vida dos chefes com cara de chefe.
   Referência (Elden Ring, Genshin, Endfield): emblema do chefe à esquerda, rastro de dano que segura e desce depois do golpe
   (o jogador lê quanto tirou), marcas de 25/50/75 %, tranco no golpe forte. Da metade para baixo entra em FÚRIA (Mod 518):
   a barra racha, a luz do poder daquele chefe vaza pelas rachaduras e o emblema acende; abaixo de 25 % racha inteira.
   Só manipula o DOM existente (#enemy-hud / #enemy-hp-track / #enemy-hp-fill); quem já escreve a largura continua igual. */

export const BOSS_FURY_AT = 50;
export const BOSS_RAGE_AT = 25;
const TRAIL_HOLD = .45, TRAIL_SPEED = 38; // s antes de descer; % por segundo

/* Mod 518: cada chefe tem o seu emblema e a sua cor. Saiu o fogo da metade da vida; agora a barra RACHA e a luz do poder dele vaza pelas rachaduras.
   cor = energia que vaza; claro = miolo da luz; escuro e vivo = o "sangue" da barra; metal = moldura; e = desenho do emblema (viewBox 64). */
const olho = (x, y) => `<circle class="bb-eye" cx="${x}" cy="${y}" r="5.5"/>`;
export const BRASOES = Object.freeze({
  vhazrael: { cor: '#ff2438', claro: '#ffd0c4', escuro: '#3a0208', vivo: '#c3101f', metal: '#c08a4a', e: `<path class="bb-metal" d="M8 24 15 6l8 13 9-16 9 16 8-13 7 18-5 13H13Z"/><path class="bb-corpo" d="M14 32h36l-3 18-15 11-15-11Z"/><path class="bb-fenda" d="m32 3-4 17 6 6-5 9 5 9-2 17"/>${olho(24, 42)}${olho(40, 42)}` },
  vorgazhek: { cor: '#9a4bff', claro: '#f0dcff', escuro: '#16042e', vivo: '#6a1fd0', metal: '#8d86b8', e: `<circle class="bb-metal" cx="32" cy="32" r="28"/><circle class="bb-corpo" cx="37" cy="29" r="23"/><path class="bb-metal" d="M32 6 36 34 32 60 28 34Z"/><path class="bb-metal" d="M20 38h24l-3 4H23Z"/><circle class="bb-eye" cx="32" cy="30" r="8"/>` },
  zarkhael: { cor: '#5fd0ff', claro: '#eefaff', escuro: '#031626', vivo: '#1f7fc0', metal: '#a9c2d2', e: `<path class="bb-corpo" d="M17 58 41 8l5 3-23 49Z"/><path class="bb-metal" d="M45 6C28-1 9 8 4 28c10-12 22-15 35-10Z"/><path class="bb-metal" d="M36 34h20L48 46l8 13H36l8-13Z"/><path class="bb-fenda" d="M46 39v14"/>${olho(45, 14)}` },
  veraxion: { cor: '#ffd45a', claro: '#fffbe0', escuro: '#1c1402', vivo: '#c08a12', metal: '#d9c083', e: `<path class="bb-metal" d="M30 6h4v46h10v6H20v-6h10Z"/><path class="bb-metal" d="M6 16 32 9l26 7-1 4-25-6-25 6Z"/><path class="bb-corpo" d="M3 36 11 18l8 18c-2 8-14 8-16 0Z"/><path class="bb-corpo" d="m45 36 8-18 8 18c-2 8-14 8-16 0Z"/>${olho(32, 14)}` },
  ganancia: { cor: '#ffb21e', claro: '#fff4c8', escuro: '#1f0a02', vivo: '#d06a08', metal: '#f0c052', e: `<circle class="bb-metal" cx="32" cy="32" r="29"/><circle class="bb-corpo" cx="32" cy="32" r="22"/><path class="bb-metal" d="M10 32c12-17 32-17 44 0-12 17-32 17-44 0Z"/><circle class="bb-corpo" cx="32" cy="32" r="10"/><path class="bb-eye" d="M32 22c5 6 5 14 0 20-5-6-5-14 0-20Z"/>` },
  mini: { cor: '#ff6a2a', claro: '#ffe6c0', escuro: '#240604', vivo: '#a82a12', metal: '#b0793a', e: `<path class="bb-metal" d="M12 26C2 20 3 8 9 2c1 9 6 13 14 15Zm40 0c10-6 9-18 3-24-1 9-6 13-14 15Z"/><path class="bb-corpo" d="M12 22 32 12l20 10-3 22-17 17-17-17Z"/><path class="bb-metal" d="M32 14 38 34 32 58 26 34Z"/>${olho(22, 32)}${olho(42, 32)}` }
});
/** O nome que está escrito em cima da barra já diz de quem ela é. */
export function brasaoDe(nome = '') { const n = String(nome).toUpperCase(); return /VHAZRAEL/.test(n) ? 'vhazrael' : /VORGAZHEK/.test(n) ? 'vorgazhek' : /ZAR.?KHAEL/.test(n) ? 'zarkhael' : /V[ÉE]RAXION/.test(n) ? 'veraxion' : /GAN[ÂA]NCIA/.test(n) && !/SEGUIDOR/.test(n) ? 'ganancia' : 'mini'; }

/* Rachaduras: caminhos em zigue-zague que descem da borda (viewBox 400×20). As três primeiras abrem na metade da vida, as outras no fim. */
const RACHAS = ['M196 0 191 6 199 10 192 15 197 20M199 10 211 13 219 11M191 6 178 8 171 5', 'M92 0 97 7 90 11 95 20M97 7 110 9 116 14', 'M306 20 301 13 309 9 304 0M301 13 288 11 281 15', 'M142 20 147 12 140 7 146 0M147 12 159 15', 'M250 0 246 8 254 12 249 20M246 8 233 6', 'M352 0 348 9 356 12 351 20M40 20 45 11 38 7 42 0'];
const rachaSvg = `<svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true">${RACHAS.map((d, i) => `<g class="bb-racha${i > 2 ? ' fim' : ''}" style="--i:${i % 3}"><path class="fora" pathLength="1" d="${d}"/><path class="dentro" pathLength="1" d="${d}"/></g>`).join('')}</svg>`;

/** Estado puro (testável): rastro de dano, golpe forte e fase. */
export function bossBarStep(st, dt, pct, isBoss) {
  pct = Math.max(0, Math.min(100, +pct || 0));
  if (st.last === undefined) { st.last = pct; st.trail = pct; st.hold = 0; st.hit = 0; }
  if (pct < st.last - .01) { if (st.last - pct >= 4) st.hit = .18; st.hold = TRAIL_HOLD; }
  else if (pct > st.last + .01) st.trail = Math.max(st.trail, pct); // cura: o rastro acompanha
  st.last = pct;
  if (st.hold > 0) st.hold -= dt; else st.trail = Math.max(pct, st.trail - TRAIL_SPEED * dt);
  if (st.trail < pct) st.trail = pct;
  st.hit = Math.max(0, st.hit - dt);
  st.phase = !isBoss || pct <= 0 ? 'calm' : pct <= BOSS_RAGE_AT ? 'rage' : pct <= BOSS_FURY_AT ? 'fury' : 'calm';
  return st;
}

export function createBossBar(doc = globalThis.document) {
  const hud = doc && doc.getElementById('enemy-hud'), track = doc && doc.getElementById('enemy-hp-track'), fill = doc && doc.getElementById('enemy-hp-fill');
  if (!hud || !track || !fill) return { update() {}, state: {} };
  const el = (tag, cls, html) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  const trail = el('div'); trail.id = 'enemy-hp-trail'; track.insertBefore(trail, fill);
  for (const p of [25, 50, 75]) { const t = el('i', 'bb-tick'); t.style.left = p + '%'; track.appendChild(t); }
  const racha = el('div', '', rachaSvg); racha.id = 'boss-racha'; track.appendChild(racha);
  const veio = el('div'); veio.id = 'boss-veio'; fill.appendChild(veio); // energia que corre por dentro da vida
  const skull = el('div'); skull.id = 'boss-skull'; hud.appendChild(skull);
  const tag = el('div', '', 'FÚRIA'); tag.id = 'boss-fury'; hud.appendChild(tag);
  let marca = ''; const veste = nome => { const m = brasaoDe(nome); if (m === marca) return; marca = m; const B = BRASOES[m]; skull.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${B.e}</svg>`; for (const k of ['cor', 'claro', 'escuro', 'vivo', 'metal']) hud.style.setProperty('--b-' + k, B[k]); };
  const st = {}; let shown = { trail: -1, phase: '', hit: false };
  function update(dt, pct, isBoss, nome) {
    if (isBoss) veste(nome);
    bossBarStep(st, Math.min(.1, dt || 0), pct, isBoss);
    const tw = Math.round(st.trail * 10) / 10;
    if (tw !== shown.trail) { trail.style.width = tw + '%'; shown.trail = tw; }
    if (st.phase !== shown.phase) { hud.classList.toggle('fury', st.phase !== 'calm'); hud.classList.toggle('rage', st.phase === 'rage'); if (st.phase === 'fury' && shown.phase === 'calm') { hud.classList.remove('bb-enter'); void hud.offsetWidth; hud.classList.add('bb-enter'); } shown.phase = st.phase; }
    const hit = st.hit > 0; if (hit !== shown.hit) { hud.classList.toggle('bb-hit', hit); shown.hit = hit; }
  }
  return { update, state: st };
}

/** Liga a barra num laço próprio (rAF): get() → {pct, boss, visible}. Funciona em qualquer luta que use o #enemy-hud. */
export function mountBossBar(get, doc = globalThis.document) {
  const bar = createBossBar(doc); let t0 = performance.now();
  const loop = now => { const dt = (now - t0) / 1000; t0 = now; try { const g = get(); if (g && g.visible) bar.update(dt, g.pct, g.boss, g.nome); } catch (_) { /* HUD ainda montando */ } requestAnimationFrame(loop); };
  requestAnimationFrame(loop); return bar;
}
