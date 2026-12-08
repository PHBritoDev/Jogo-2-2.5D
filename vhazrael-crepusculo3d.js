import { smooth, easeOut, hash, groundNormal } from './celestial-fxkit3d.js';
/**
 * Mod 395 — LÂMINA DO CREPÚSCULO ABISSAL (substitui o desenho da Ruptura do Trono; a lógica de dano continua em
 * vhazrael3d.js). Pedido do criador: núcleo de energia forte e definido, trajetória clara, corte com profundidade,
 * explosão construída em camadas, faíscas e fragmentos coerentes, dissipação limpa e QUASE NENHUMA fumaça.
 *
 * Princípios tirados da referência (estudo, não cópia): a energia é SUGADA para a lâmina antes de existir o golpe;
 * a coluna nasce da ponta da espada; o corte arrasta a coluna (o feixe é a própria lâmina estendida); o impacto tem
 * um núcleo branco, anéis duros e detritos balísticos; tudo some por erosão, não por névoa.
 *
 * Paleta própria do VHAZRAEL: núcleo branco-quente, corpo carmim, borda violeta e filetes negros (raios).
 * Interface idêntica a createRuptureVFX: { draw(s, blade, boss), begin(camera, t, q, target), end(), clear(), dispose(),
 * camHint, tint }. Usa só os sistemas instanciados do kit (zero alocação por quadro, sem luzes dinâmicas).
 */
const WHITE = [1, .97, .93], CORE = [1, .86, .78], CRIM = [1, .06, .16], DEEP = [.55, .02, .1], VIO = [.62, .2, 1], BLACK = [.05, .0, .03];
const c4 = (c, a) => [c[0], c[1], c[2], a];
const lerp = (a, b, k) => a + (b - a) * k;

import { createThroneReferenceVFX } from './vhazrael-reference-sakuga3d.js?v=mod395-ref';
import { createRupturaRef395 } from './vhazrael-ruptura-ref395.js?v=mod395-ref';
export const CREPUSCULO_BUILD = '395-crepusculo-referencia';

export function createRuptureVFX(T, kit) {
  const { glow, rib, decals, shard, ring, boltRib, ground, root } = kit;
  // Camadas do vídeo de referência: asas preto-violeta, rasgo branco-carmim, raios e basalto (Mod 275) + mira, domo, anéis e pilar (Mod 395)
  const reference = root ? createThroneReferenceVFX(T, root) : null, refVideo = root ? createRupturaRef395(T, { root, ground, boltRib }) : null;
  let low = false, tint = 0, hint = null, time = 0; const nrm = [0, 1, 0], tip = { x: 0, y: 0, z: 0 }, hilt = { x: 0, y: 0, z: 0 };
  const seg = (ax, ay, az, bx, by, bz, wa, wb, ca, cb) => rib.seg(ax, ay, az, bx, by, bz, wa, wb, ca, cb);

  /** Coluna/feixe em três camadas: borda violeta larga e fraca, corpo carmim, núcleo branco fino (todas aditivas e nítidas). */
  function column(ax, ay, az, bx, by, bz, w, k, flick) {
    if (k <= .01) return;
    const f = 1 + .08 * Math.sin(time * 37 + flick) + .05 * Math.sin(time * 91 + flick * 2);
    seg(ax, ay, az, bx, by, bz, w * 2.1 * f, w * 1.5 * f, c4(VIO, .16 * k), c4(VIO, .05 * k));
    seg(ax, ay, az, bx, by, bz, w * 1.05 * f, w * .8 * f, c4(CRIM, .62 * k), c4(CRIM, .3 * k));
    seg(ax, ay, az, bx, by, bz, w * .36 * f, w * .24 * f, c4(CORE, .95 * k), c4(WHITE, .7 * k));
  }

  /** A — energia convergindo para a lâmina; B — coluna da ponta para o céu. */
  function drawCharge(s, blade, boss) {
    const T0 = s.T, age = s.age, kRaise = smooth(age / T0.raise), kCharge = smooth((age - T0.raise) / Math.max(.05, T0.charge - T0.raise));
    const k = Math.min(1, .35 * kRaise + .65 * kCharge), gy = ground(boss.x, boss.z);
    hilt.x = blade.a.x; hilt.y = blade.a.y; hilt.z = blade.a.z; tip.x = blade.b.x; tip.y = blade.b.y; tip.z = blade.b.z;
    // lâmina em brasa: a energia percorre o fio da guarda até a ponta
    column(hilt.x, hilt.y, hilt.z, tip.x, tip.y, tip.z, .16 + .22 * k, .5 + .5 * k, 1);
    glow.add(tip.x, tip.y, tip.z, .8 + 2.6 * k, .8 + 2.6 * k, CRIM[0], CRIM[1], CRIM[2], .55 * k, 0);
    glow.add(tip.x, tip.y, tip.z, .45 + 1.1 * k, .45 + 1.1 * k, 1, .95, .9, .9 * k, 2, time * .7);
    // correntes convergentes (filetes que aceleram para a ponta)
    const N = low ? 12 : 26;
    for (let i = 0; i < N; i++) {
      const sd = i * 7.13 + s.id, p = (age * (1.1 + .5 * hash(sd)) + hash(sd + 1)) % 1, e = p * p * p, an = hash(sd + 2) * 6.283 + age * .4;
      const R = 6 + 5 * hash(sd + 3), sx = boss.x + Math.cos(an) * R, sz = boss.z + Math.sin(an) * R, sy = gy + .3 + 5 * hash(sd + 4);
      const x = lerp(sx, tip.x, e), y = lerp(sy, tip.y, e), z = lerp(sz, tip.z, e), L = .4 + 2.6 * e;
      const dx = tip.x - sx, dy = tip.y - sy, dz = tip.z - sz, l = Math.hypot(dx, dy, dz) || 1, a = k * Math.min(1, p * 3) * (1 - smooth((p - .9) / .1));
      const dark = i % 4 === 0; // um em quatro é um filete negro (contraste, nunca fumaça)
      seg(x - dx / l * L, y - dy / l * L, z - dz / l * L, x, y, z, .03, dark ? .14 : .11, c4(dark ? BLACK : CRIM, 0), c4(dark ? VIO : WHITE, a * (dark ? .5 : .85)));
    }
    // coluna para o céu (só na carga)
    if (kCharge > 0 && s.phase !== 'slash') {
      const H = 46 * easeOut(kCharge), w = .8 + 2.4 * kCharge;
      column(tip.x, tip.y, tip.z, tip.x, tip.y + H, tip.z, w, kCharge, 3);
      for (let g = 1; g <= (low ? 3 : 6); g++) glow.add(tip.x, tip.y + H * g / 7, tip.z, w * 3.2, w * 3.2, CRIM[0], CRIM[1], CRIM[2], .32 * kCharge, 0); // halo ao longo da coluna (presença a distância)
      if (!low && kCharge > .3) for (let i = 0; i < 2; i++) boltRib(Math.floor(time * 14) + i * 31 + s.id, tip.x, tip.y + 1, tip.z, tip.x + (hash(i + Math.floor(time * 14)) - .5) * 6, tip.y + 8 + 10 * hash(i + 3), tip.z + (hash(i + 7) - .5) * 6, .12, VIO, .6 * kCharge);
    }
    // MOD 402 — carga longa (5 s): a energia cresce em degraus, sem fumaça, sem esfera e sem cones.
    if (s.phase === 'charge' && kCharge > 0) {
      const hold = kCharge, beat = (age - T0.raise) * 1.25, pulse = beat % 1;
      // 1. fitas de luz em hélice subindo do chão até a ponta (duas voltas, sentido alternado)
      const H = low ? 2 : 4, P = low ? 14 : 22;
      for (let h = 0; h < H; h++) {
        const dir = h % 2 ? -1 : 1, ph = h * 1.5708 + time * (1.6 + .5 * h) * dir, R0 = 3.6 + .6 * h;
        let ox = 0, oy = 0, oz = 0;
        for (let j = 0; j <= P; j++) {
          const u = j / P, e = u * u, an = ph + u * 6.283 * 1.35 * dir, R = R0 * (1 - e) + .18;
          const x = lerp(boss.x + Math.cos(an) * R, tip.x, e), z = lerp(boss.z + Math.sin(an) * R, tip.z, e), y = lerp(gy + .15, tip.y, u);
          if (j > 0) { const a = hold * (.25 + .75 * u) * (.7 + .3 * Math.sin(time * 9 + h + u * 7)); seg(ox, oy, oz, x, y, z, .05 + .05 * u, .05 + .07 * u, c4(h % 2 ? VIO : CRIM, a * .55), c4(WHITE, a * .8)); }
          ox = x; oy = y; oz = z;
        }
      }
      // 2. pulso de carga: anel fino que corre pelo chão a cada batida, mais forte conforme a carga cresce
      ring(boss.x, gy + .07, boss.z, 1.5 + 9 * easeOut(pulse), (1 - pulse) * (.25 + .6 * hold));
      // 3. glints em cruz piscando ao longo da lâmina (faíscas pontuais, não nuvem)
      const G = low ? 3 : 7;
      for (let i = 0; i < G; i++) {
        const sd = Math.floor(time * 11) * 13 + i * 5 + s.id, u = hash(sd), on = hash(sd + 1) < .55 + .4 * hold;
        if (!on) continue; const x = lerp(hilt.x, tip.x, u), y = lerp(hilt.y, tip.y, u), z = lerp(hilt.z, tip.z, u), sz = .25 + .7 * hold * hash(sd + 2);
        glow.add(x, y, z, sz * 2.2, sz * .35, 1, .93, .9, .9 * hold, 2, hash(sd + 3) * 3.14);
        glow.add(x, y, z, sz * .35, sz * 2.2, 1, .93, .9, .9 * hold, 2, hash(sd + 3) * 3.14);
      }
      // 4. raios curtos presos à lâmina no fim da carga (aviso de que o corte vem)
      if (!low && hold > .55) for (let i = 0; i < 2; i++) { const sd = Math.floor(time * 18) + i * 17 + s.id, u = hash(sd); boltRib(sd, lerp(hilt.x, tip.x, u), lerp(hilt.y, tip.y, u), lerp(hilt.z, tip.z, u), tip.x + (hash(sd + 1) - .5) * 3, tip.y + 1 + 2 * hash(sd + 2), tip.z + (hash(sd + 3) - .5) * 3, .06, hash(sd + 4) > .5 ? VIO : CRIM, .7 * (hold - .55) / .45); }
    }
    // círculo no chão que se fecha (aviso legível, linha dura)
    groundNormal(ground, boss.x, boss.z, nrm);
    ring(boss.x, gy + .06, boss.z, 7.5 - 4.5 * k, .5 + .5 * k); ring(boss.x, gy + .06, boss.z, 3.2 + 1.2 * Math.sin(time * 6), .35 * k);
    decals.add(boss.x, gy + .03, boss.z, 2.6 + 1.4 * k, 1, .08, .18, .4 * k, 1, k, s.id, nrm);
    // C — o corte: a coluna desaba para a frente acompanhando a espada
    if (s.phase === 'slash' || (s.age >= T0.charge && s.age < T0.cut + .3)) {
      const u = smooth((s.age - T0.charge) / Math.max(.05, T0.cut - T0.charge)), fx = s.dx, fz = s.dz;
      const vx = fx * Math.sin(u * 1.45), vy = Math.cos(u * 1.45), vz = fz * Math.sin(u * 1.45), Lc = lerp(46, Math.max(10, s.len), u);
      column(tip.x, tip.y, tip.z, tip.x + vx * Lc, Math.max(gy + .4, tip.y + vy * Lc), tip.z + vz * Lc, 1.9, 1, 5);
      // leque do rastro: arco varrido pela lâmina (a profundidade do corte)
      const M = low ? 7 : 14;
      for (let j = 0; j < M; j++) {
        const a0 = (j / M) * u * 1.45, a1 = ((j + 1) / M) * u * 1.45, r = 7, fade = (j + 1) / M;
        seg(tip.x + fx * Math.sin(a0) * r, tip.y + Math.cos(a0) * r, tip.z + fz * Math.sin(a0) * r, tip.x + fx * Math.sin(a1) * r, tip.y + Math.cos(a1) * r, tip.z + fz * Math.sin(a1) * r, .9 * fade, .9 * fade, c4(CRIM, .5 * fade), c4(WHITE, .7 * fade));
      }
    }
  }

  /** D — feixe rente ao chão até o ponto de contato; some por afinamento (erosão), sem fumaça. */
  function drawBeam(s) {
    const it = s.phase === 'fade' ? 9 : s.t || 0, reach = (s.front ?? s.len) * easeOut(Math.min(1, it / .16)), gy0 = ground(s.x, s.z);
    const life = 1 - smooth((it - .25) / .55); if (life <= 0 && it > 1) { drawScar(s, it); return; }
    const N = low ? 6 : 12; let px = s.x, pz = s.z, py = gy0 + 1;
    for (let i = 1; i <= N; i++) {
      const d = reach * i / N, x = s.x + s.dx * d, z = s.z + s.dz * d, y = ground(x, z) + 1.1, grow = .5 + .5 * smooth(d / Math.max(1, s.len * .45));
      column(px, py, pz, x, y, z, 2.6 * grow * Math.max(.05, life), life, i);
      if (i === N && life > .2) glow.add(x, y, z, 7 * grow * life, 5 * grow * life, CRIM[0], CRIM[1], CRIM[2], .6 * life, 0); // massa de energia na frente do corte
      // parede vertical do corte (profundidade): lâmina de luz em pé ao longo da trajetória
      if (i % 2 === 0) seg(x, y - 1, z, x, y + 3.4 * grow * life, z, .5 * life, .05, c4(CRIM, .5 * life), c4(VIO, 0));
      px = x; py = y; pz = z;
    }
    drawScar(s, it);
    // faíscas que saem pelos lados da lâmina (balísticas, com gravidade)
    if (it < 1.2) for (let i = 0; i < (low ? 14 : 34); i++) {
      const sd = s.id * 13 + i, d = reach * hash(sd), side = hash(sd + 1) > .5 ? 1 : -1, v = 5 + 7 * hash(sd + 2), vy = 3 + 6 * hash(sd + 3), tt = Math.max(0, it - hash(sd + 4) * .2);
      const x = s.x + s.dx * d + s.dz * side * v * tt, z = s.z + s.dz * d - s.dx * side * v * tt, y = ground(s.x + s.dx * d, s.z + s.dz * d) + 1 + vy * tt - 9.8 * tt * tt;
      if (y < ground(x, z)) continue; const a = 1 - smooth(tt / .9);
      glow.add(x, y, z, .07, .42, i % 3 ? 1 : .7, i % 3 ? .55 : .3, i % 3 ? .3 : 1, a, 3, Math.atan2(vy - 19.6 * tt, v));
    }
  }

  /** fissura incandescente que fica no chão e esfria (vermelho → escuro), sem neblina */
  function drawScar(s, it) {
    const k = 1 - smooth((it - 1) / 2.2); if (k <= 0) return; const L = s.front ?? s.len, N = low ? 5 : 10;
    for (let i = 0; i < N; i++) {
      const d0 = L * i / N, d1 = L * (i + 1) / N, j0 = (hash(s.id + i) - .5) * .5, j1 = (hash(s.id + i + 1) - .5) * .5;
      const x0 = s.x + s.dx * d0 + s.dz * j0, z0 = s.z + s.dz * d0 - s.dx * j0, x1 = s.x + s.dx * d1 + s.dz * j1, z1 = s.z + s.dz * d1 - s.dx * j1;
      seg(x0, ground(x0, z0) + .06, z0, x1, ground(x1, z1) + .06, z1, .22 * k, .22 * k, c4(CRIM, .8 * k), c4([1, .35, .1], .7 * k));
    }
  }

  /** E — contato: núcleo branco, anéis duros, coluna curta, detritos e faíscas balísticas; segunda descarga no mesmo centro. */
  function drawImpact(s) {
    const it = s.phase === 'fade' ? 9 : s.t || 0, x = s.ix, z = s.iz, y = s.iy ?? ground(x, z), T0 = s.T;
    const core = 1 - smooth(it / .42);
    if (core > 0) {
      glow.add(x, y + 1.2, z, 7 * core + 1, 7 * core + 1, 1, .97, .93, core, 0);
      glow.add(x, y + 1.2, z, 12 * core, 9 * core, CRIM[0], CRIM[1], CRIM[2], .7 * core, 0);
      glow.add(x, y + 1.2, z, 6 * core, 6 * core, 1, 1, 1, core, 2, it * 2);
      column(x, y, z, x, y + 16 * easeOut(Math.min(1, it / .2)), z, 2.6 * core, core, 9);
    }
    for (const [t0, sp, th] of [[0, 1, .9], [.08, .8, .5], [(T0.blast || .6), 1.1, .8]]) {
      const u = (it - t0) / .7; if (u < 0 || u > 1) continue; ring(x, y + .12, z, 1 + 19 * easeOut(u) * sp, th * (1 - u));
    }
    if (it < 2.2) {
      for (let i = 0; i < (low ? 10 : 22); i++) { // fragmentos de rocha (massa: sobem, caem e quicam uma vez)
        const sd = s.id * 31 + i, an = hash(sd) * 6.283, v = 4 + 8 * hash(sd + 1), vy = 6 + 9 * hash(sd + 2), tt = it;
        let yy = vy * tt - 9.8 * tt * tt; const tLand = 2 * vy / 9.8; if (tt > tLand) { const t2 = tt - tLand; yy = Math.max(0, vy * .25 * t2 - 9.8 * t2 * t2); }
        const xx = x + Math.cos(an) * v * Math.min(tt, tLand + .3), zz = z + Math.sin(an) * v * Math.min(tt, tLand + .3);
        shard(xx, ground(xx, zz) + Math.max(.05, yy), zz, .14 + .3 * hash(sd + 3), tt * 7 + i, tt * 5, i, 1);
      }
      for (let i = 0; i < (low ? 16 : 40); i++) { // faíscas radiais
        const sd = s.id * 57 + i, an = hash(sd) * 6.283, v = 9 + 14 * hash(sd + 1), vy = 2 + 9 * hash(sd + 2), tt = it;
        const xx = x + Math.cos(an) * v * tt, zz = z + Math.sin(an) * v * tt, yy = y + .6 + vy * tt - 9.8 * tt * tt, a = 1 - smooth(tt / (.5 + .5 * hash(sd + 3)));
        if (a > 0 && yy > ground(xx, zz)) glow.add(xx, yy, zz, .08, .5, 1, i % 2 ? .45 : .82, i % 2 ? .2 : .6, a, 3, Math.atan2(vy - 19.6 * tt, v));
      }
    }
    groundNormal(ground, x, z, nrm);
    decals.add(x, y + .02, z, 3.6 + 1.6 * smooth(it / 1.4), 1, .1, .06, .75 * (1 - smooth((it - 1.5) / 2.5)), 1, Math.min(1, it), s.id + 23, nrm);
  }

  return {
    get camHint() { return hint; }, get tint() { return tint; },
    get referenceStats() { return reference ? { ...reference.stats(), video: refVideo.stats } : null; },
    begin(camera, t, q) { time = t; low = q === 0; tint = 0; hint = null; if (reference) reference.begin(camera.position); if (refVideo) refVideo.begin(t); },
    draw(s, blade, boss) {
      if (s.cancel) return; const T0 = s.T; tint = Math.max(tint, Math.min(1, (s.dim || 0) / .75));
      if ((s.phase === 'raise' || s.phase === 'charge' || s.phase === 'slash' || ((s.phase === 'wave' || s.phase === 'impact') && s.age < T0.cut + .3)) && blade && boss) drawCharge(s, blade, boss);
      if (s.phase === 'wave' || s.phase === 'impact' || s.phase === 'fade') drawBeam(s);
      if ((s.phase === 'impact' || s.phase === 'fade') && s.ix !== undefined) drawImpact(s);
      if (reference) reference.render(s, blade, boss, low, ground); if (refVideo) refVideo.draw(s, low);
    },
    end() {}, clear() { tint = 0; hint = null; if (reference) reference.clear(); if (refVideo) refVideo.clear(); }, dispose() { if (reference) reference.dispose(); if (refVideo) refVideo.dispose(); }
  };
}
