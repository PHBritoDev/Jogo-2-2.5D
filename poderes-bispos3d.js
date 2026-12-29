/**
 * Mod 503 (E4) — o poder que cada Bispo deixou na marca da mão do herói, com o desenho do próprio Bispo:
 * VHAZRAEL → Floresta de Espinhos · VORGAZHEK → Vórtices de Fogo · ZAR'KHAEL → Fera dos Mil Olhos · VÉRAXION → Quatro Sentenças.
 * O movimento e o efeito são os mesmos módulos que os Bispos usam; só o alvo mudou de lado. Um poder de cada vez, sem mana.
 * ctx: chao · bloqueado · camera · leve() · heroi() → {x,y,z,yaw} · alvos() → [{id,x,y,z,radius,height,pesado}] · area(x,z,r,dano) ·
 * um(id,dano) · puxa(id,dx,dz) · som(nome,ganho) · treme(k) · inclina(x,z) · espada() → Promise da geometria · fx() (evolucao3d).
 */
import { PODERES, GOLPE_DO_PODER as G } from './maestria.js';
import { createVhazraelVFX } from './vhazrael-vfx3d.js';
import { createTornadoRitual, createTornadoVFX } from './vorgazhek-tornado3d.js';
import { zkBeastSpawn, zkBeastStep } from './zarkhael-beast3d.js';
import { createZarkhaelBeastVFX } from './zarkhael-beast-vfx3d.js';
import { createFourSwords } from './veraxion-four-swords3d.js';
import { createFourSwordsVFX } from './veraxion-four-swords-vfx3d.js';

/** Onda de espinhos em volta do alvo: o primeiro nasce embaixo dele, os outros fecham a roda. Pura, para teste. */
export function ondaDeEspinhos(alvo, onda, { chao = () => 0, bloqueado = () => false, sorte = Math.random, id = 0 } = {}) {
  const n = 7 + onda, sai = [], a0 = sorte() * 6.283;
  for (let i = 0; i < n; i++) { const a = a0 + i / (n - 1) * 6.283, d = i ? 1.1 + onda * .55 + sorte() * .7 : 0, x = alvo.x + Math.sin(a) * d, z = alvo.z + Math.cos(a) * d; if (i && bloqueado(x, z)) continue; const l = a + Math.PI + (sorte() - .5) * 1.1;
    sai.push({ id: id + i + 1, wave: onda, x, z, y: chao(x, z), lx: Math.sin(l), lz: Math.cos(l), warn: .42 + i * .02, t: 0, phase: 'warn', seed: sorte() * 100, h: 2.6 + sorte() * 1.7 }); }
  return sai;
}
export const ESPINHO = Object.freeze({ intervalo: .62, ativo: .35, fica: .8, some: .35, raio: 3 });

export function criaPoderesDosBispos(THREE, scene, ctx) {
  const V = {}; let agora = null, geoEspada = null, qual = '';
  const vfx = id => V[id] || (V[id] = id === 'espinhos' ? createVhazraelVFX(THREE, scene, { ground: ctx.chao }) : id === 'vortices' ? createTornadoVFX(THREE, scene, { base: './' }) : id === 'fera' ? createZarkhaelBeastVFX(THREE, scene) : createFourSwordsVFX(THREE, scene, { swordGeometry: geoEspada, low: ctx.leve() }));
  const alvoDe = id => { const L = ctx.alvos(); return L.find(a => a.id === id) || L[0] || null; };

  const COMO = {
    espinhos(alvo) {
      const s = { id: 1, type: 'thorns', owner: 'heroi', t: 0, spikes: [], wave: 0 }; let conta = 0, bateu = new Set(), centro = { x: alvo.x, z: alvo.z };
      return { passo(dt) {
        s.t += dt; if (s.wave < G.espinhos.ondas && s.t >= s.wave * ESPINHO.intervalo) { const a = alvoDe(alvo.id); if (a) centro = { x: a.x, z: a.z }; const L = ondaDeEspinhos(centro, s.wave, { chao: ctx.chao, bloqueado: ctx.bloqueado, id: conta }); conta += 20; for (const p of L) p.c = centro; s.spikes.push(...L); s.wave++; ctx.som('warn', .4); }
        for (let i = s.spikes.length - 1; i >= 0; i--) { const p = s.spikes[i]; p.t += dt;
          if (p.phase === 'warn' && p.t >= p.warn) { p.phase = 'active'; p.t = 0; if (!bateu.has(p.wave)) { bateu.add(p.wave); ctx.som('stick', .9); ctx.treme(.12); ctx.area(p.c.x, p.c.z, ESPINHO.raio, G.espinhos.onda); } }
          else if (p.phase === 'active' && p.t >= ESPINHO.ativo) { p.phase = 'hold'; p.t = 0; } else if (p.phase === 'hold' && p.t >= ESPINHO.fica) { p.phase = 'retract'; p.t = 0; } else if (p.phase === 'retract' && p.t >= ESPINHO.some) s.spikes.splice(i, 1); }
        vfx('espinhos').update(dt, ctx.camera, [s], [], ctx.leve() ? 0 : 1); return s.wave < G.espinhos.ondas || s.spikes.length > 0;
      } };
    },
    vortices(alvo) {
      const r = createTornadoRitual({ T: { waves: 1, windup: .25, form: .7, hold: 2.6 }, ground: ctx.chao, blocked: ctx.bloqueado }).start(alvo); let conta = 0, onde = { x: alvo.x, z: alvo.z };
      return { passo(dt) {
        const a = alvoDe(alvo.id); if (a) onde = { x: a.x, z: a.z }; for (const e of r.step(dt, { ...onde, iframes: true })) { if (e.type === 'wave') ctx.som('tear', .8); if (e.type === 'active') ctx.som('storm', .4); }
        const vivos = r.st.tornados.filter(o => o.active); conta += dt; const bate = conta >= .5; if (bate) conta -= .5;
        for (const q of ctx.alvos()) { const f = !q.pesado && r.pullAt(q.x, q.z); if (f) ctx.puxa(q.id, f.x * dt * .7, f.z * dt * .7); if (bate && vivos.some(o => Math.hypot(q.x - o.x, q.z - o.z) < G.vortices.raio + (q.radius || .5))) ctx.um(q.id, G.vortices.tique); }
        vfx('vortices').update(r, dt, ctx.leve() ? 0 : 1, ctx.inclina, ctx.camera); return !r.done;
      } };
    },
    fera(alvo) {
      const h = ctx.heroi(), d = Math.hypot(alvo.x - h.x, alvo.z - h.z) || 1, a = { id: 'heroi', x: h.x, z: h.z, yaw: Math.atan2(alvo.x - h.x, alvo.z - h.z), alive: true }; let estourou = false;
      const mundo = { time: 0, ground: ctx.chao, blocked: ctx.bloqueado, los: () => true, enemyTargets: () => ctx.alvos().map(q => ({ ...q, alive: true })), damageTarget(id) { ctx.um(id, G.fera.mordida); return 'hit'; },
        event(t, e) { if (t !== 'zkBeast') return; if (e.phase === 'summon') ctx.som('gravity', .7); if (e.phase === 'bite') { ctx.som('heavy', 1); ctx.treme(.24); } if (e.phase === 'dome' && !estourou) { estourou = true; ctx.som('boom', .8); ctx.treme(.2); ctx.area(e.beast.x, e.beast.z, G.fera.raio, G.fera.estouro); } } };
      const longe = Math.max(0, d - 9), b = zkBeastSpawn(mundo, a, alvo, longe ? { x: h.x + (alvo.x - h.x) / d * (longe + 1.7), z: h.z + (alvo.z - h.z) / d * (longe + 1.7) } : null); ctx.fx().onda(b.x, b.z, 2.6, PODERES[2].cor, { alto: 1.2 }); let vivo = true;
      return { passo(dt) { mundo.time += dt; const q = alvoDe(alvo.id); if (vivo) vivo = zkBeastStep(mundo, a, b, dt, q && { ...q, alive: true }); const X = vfx('fera'); X.sync(vivo ? b : null, true, dt, ctx.camera); X.update(dt, ctx.leve() ? 0 : 1, ctx.camera); return vivo || X.stats().domeOn > 0; } };
    },
    sentencas(alvo) {
      const h = ctx.heroi(), chefe = { x: h.x, y: ctx.chao(h.x, h.z), z: h.z, yaw: Math.atan2(alvo.x - h.x, alvo.z - h.z), h: 2 };
      const s = createFourSwords({ ground: ctx.chao, blocked: ctx.bloqueado, seed: Math.random(), T: { auraIn: .35, raiseAt: .2, manifestAt: .3, manifestEnd: 1, lockAt: 1.05, releaseAt: 1.4, holdAfter: 0, ringR: [1.7, 2.4], minSep: 2, nearOff: 0 } }).start(chefe, null); let onde = { ...alvo }, vx = 0, vz = 0;
      return { passo(dt) {
        const q = alvoDe(alvo.id); if (q) { if (dt > 0) { const k = Math.min(1, dt * 8), lim = v => Math.max(-8, Math.min(8, v)); vx += (lim((q.x - onde.x) / dt) - vx) * k; vz += (lim((q.z - onde.z) / dt) - vz) * k; } onde = q; }
        for (const e of s.step(dt, { hero: { x: onde.x, y: onde.y, z: onde.z, vx, vz, iframes: true, alive: true } })) { if (e.type === 'manifest') ctx.som('tear', .4); if (e.type === 'release_all4') { ctx.som('launch', 1); ctx.som('blade', .8); } if (e.type === 'stuck') { ctx.som('stick', .8); ctx.area(e.x, e.z, 2.2, G.sentencas.queda); } if (e.type === 'explode') { ctx.som('boom', e.first ? 1 : .6); ctx.treme(e.first ? .28 : .12); ctx.area(e.x, e.z, G.sentencas.raio, G.sentencas.estouro); } }
        vfx('sentencas').update(s, { camera: ctx.camera, boss: chefe, low: ctx.leve() }, dt); return !s.done;
      } };
    }
  };
  const apaga = () => { if (qual && V[qual]) V[qual].clear(); agora = null; qual = ''; };
  return {
    /** Deixa o desenho pronto antes da luta, para não engasgar na primeira vez. */
    async prepara(id, compila) { if (!COMO[id] || V[id]) return; if (id === 'sentencas' && !geoEspada) geoEspada = await ctx.espada(); if (id === 'sentencas' && !geoEspada) return; const X = vfx(id); if (compila) compila(X.root); },
    pronto: id => !!V[id],
    solta(id, alvo) { if (agora || !COMO[id] || !alvo || !V[id]) return false; qual = id; agora = COMO[id](alvo); return true; },
    tick(dt) { if (!agora) return; if (!agora.passo(dt)) apaga(); },
    cancela: apaga,
    get ativo() { return qual; }
  };
}
