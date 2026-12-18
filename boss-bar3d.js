/* Mod 442 — C9: barra de vida dos chefes com cara de chefe.
   Referência (Elden Ring, Genshin, Endfield): emblema do chefe à esquerda, rastro de dano que segura e desce depois do golpe
   (o jogador lê quanto tirou), marcas de 25/50/75 %, tranco no golpe forte. Da metade para baixo entra em FÚRIA: moldura
   em brasa pulsando, chamas subindo da barra e os olhos da caveira acesos; abaixo de 25 % tudo fica mais rápido e vermelho.
   Só manipula o DOM existente (#enemy-hud / #enemy-hp-track / #enemy-hp-fill); quem já escreve a largura continua igual. */

export const BOSS_FURY_AT = 50;
export const BOSS_RAGE_AT = 25;
const TRAIL_HOLD = .45, TRAIL_SPEED = 38; // s antes de descer; % por segundo

const SKULL_SVG = `<svg viewBox="0 0 64 64" aria-hidden="true">
 <defs><radialGradient id="bbEye" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2b0"/><stop offset=".45" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>
 <linearGradient id="bbBone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3cf"/><stop offset=".55" stop-color="#e7c27a"/><stop offset="1" stop-color="#9c6a26"/></linearGradient></defs>
 <path class="bb-horn" d="M14 22 C4 18 3 8 8 3 C9 10 13 14 20 16 Z M50 22 C60 18 61 8 56 3 C55 10 51 14 44 16 Z"/>
 <path class="bb-bone" d="M32 9 C18 9 11 19 11 30 C11 37 14 41 18 43 L18 50 C18 52 20 53 22 53 L25 53 L25 48 L28 48 L28 54 L36 54 L36 48 L39 48 L39 53 L42 53 C44 53 46 52 46 50 L46 43 C50 41 53 37 53 30 C53 19 46 9 32 9 Z"/>
 <path class="bb-socket" d="M19 30 C19 25 23 23 27 25 C30 27 29 33 25 35 C21 36 19 34 19 30 Z M45 30 C45 25 41 23 37 25 C34 27 35 33 39 35 C43 36 45 34 45 30 Z"/>
 <circle class="bb-eye" cx="24.5" cy="30" r="6"/><circle class="bb-eye" cx="39.5" cy="30" r="6"/>
 <path class="bb-socket" d="M32 36 L29 42 L35 42 Z"/>
</svg>`;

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
  const flames = el('div'); flames.id = 'boss-flames';
  for (let i = 0; i < 14; i++) { const f = el('span', 'bb-flame'); f.style.left = (i / 13 * 100).toFixed(1) + '%'; f.style.animationDelay = (-(i * .37) % 1.1).toFixed(2) + 's'; f.style.setProperty('--s', (.7 + (i * 7 % 5) / 8).toFixed(2)); flames.appendChild(f); }
  track.appendChild(flames);
  const skull = el('div', '', SKULL_SVG); skull.id = 'boss-skull'; hud.appendChild(skull);
  const tag = el('div', '', 'FÚRIA'); tag.id = 'boss-fury'; hud.appendChild(tag);
  const st = {}; let shown = { trail: -1, flames: -1, phase: '', hit: false };
  function update(dt, pct, isBoss) {
    bossBarStep(st, Math.min(.1, dt || 0), pct, isBoss);
    const tw = Math.round(st.trail * 10) / 10, fw = Math.round(st.last * 10) / 10;
    if (tw !== shown.trail) { trail.style.width = tw + '%'; shown.trail = tw; }
    if (fw !== shown.flames) { flames.style.width = fw + '%'; shown.flames = fw; }
    if (st.phase !== shown.phase) { hud.classList.toggle('fury', st.phase !== 'calm'); hud.classList.toggle('rage', st.phase === 'rage'); if (st.phase === 'fury' && shown.phase === 'calm') { hud.classList.remove('bb-enter'); void hud.offsetWidth; hud.classList.add('bb-enter'); } shown.phase = st.phase; }
    const hit = st.hit > 0; if (hit !== shown.hit) { hud.classList.toggle('bb-hit', hit); shown.hit = hit; }
  }
  return { update, state: st };
}

/** Liga a barra num laço próprio (rAF): get() → {pct, boss, visible}. Funciona em qualquer luta que use o #enemy-hud. */
export function mountBossBar(get, doc = globalThis.document) {
  const bar = createBossBar(doc); let t0 = performance.now();
  const loop = now => { const dt = (now - t0) / 1000; t0 = now; try { const g = get(); if (g && g.visible) bar.update(dt, g.pct, g.boss); } catch (_) { /* HUD ainda montando */ } requestAnimationFrame(loop); };
  requestAnimationFrame(loop); return bar;
}
