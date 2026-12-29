import { blockedSegment } from './skill-path3d.js';
/**
 * Mod 468 — Olho da Tempestade: a Palavra que junta inimigos. As outras seis acertam um alvo; faltava uma para quando o herói
 * está cercado. O ciclone nasce no alvo, puxa quem estiver em volta, aperta e chama um raio no meio.
 * Regras (passo fixo de 120 Hz, sem câmera nem qualidade): quem é pesado (chefe) leva o dano, mas não é arrastado; a parede
 * segura o puxão e o raio; cada um que está dentro leva uma vez por pulso, não importa quantos sejam.
 *   nasce → puxa (6 pulsos) → aperta (o silêncio antes do raio) → raio → some
 */
export const STORM = Object.freeze({ range: 20, nasce: .55, puxa: 2.7, aperta: .4, raio: .75, some: .8, raioPuxao: 7.5, raioGolpe: 4.2, pulsos: 6, pulso: 9, final: 62, forca: 9 });
export const STORM_TOTAL = STORM.pulsos * STORM.pulso + STORM.final;

export class StormEye {
  /** alvos() → [{id,x,y,z,height,radius,pesado,alive}] de todos os inimigos; puxa(id, dx, dz) desloca um deles. */
  constructor({ hit = () => {}, puxa = () => {}, alvos = () => [], blocked = () => false, ground = () => 0, event = () => {} } = {}) {
    Object.assign(this, { hit, puxa, alvos, blocked, ground, event, active: false, phase: 'idle', time: 0, age: 0, at: { x: 0, y: 0, z: 0 }, pulsos: 0, pegos: 0 });
  }
  start(source, target, yaw = 0, mul = 1, { puxao = 1, golpe = 1 } = {}) {
    if (this.active) return false; this.kPuxao = puxao; this.kGolpe = golpe; // Mod 503 (Olho Largo)
    const d = target?.alive ? Math.hypot(target.x - source.x, target.z - source.z) : Infinity, perto = d <= STORM.range, L = perto ? 1 : 7;
    let x = source.x + (perto ? target.x - source.x : Math.sin(yaw) * L), z = source.z + (perto ? target.z - source.z : Math.cos(yaw) * L);
    /* sem alvo, o ciclone não nasce do outro lado da parede */
    if (!perto) for (let i = 1; i <= 14; i++) { const u = i / 14, X = source.x + Math.sin(yaw) * L * u, Z = source.z + Math.cos(yaw) * L * u; if (this.blocked({ x: X, y: source.y + 1, z: Z })) break; x = X; z = Z; }
    this.active = true; this.time = this.age = this.acc = 0; this.pulsos = this.pegos = 0; this.visto = new Map(); this.mul = mul; this.source = { ...source }; Object.assign(this.at, { x, y: this.ground(x, z), z }); this.phase = 'nasce'; this.event('nasce', this); return true;
  }
  cancel() { if (!this.active) return; this.active = false; this.phase = 'idle'; this.event('cancel', this); }
  phaseTo(p) { this.phase = p; this.age = 0; this.event(p, this); }
  update(dt, _alvo, { valid = true, paused = false } = {}) {
    if (!this.active || paused) return; if (!valid) { this.cancel(); return; }
    this.acc += Math.max(0, dt); while (this.acc >= 1 / 120 && this.active) { this.acc -= 1 / 120; this.step(1 / 120); }
  }
  /** Quem está dentro do raio r e não está atrás de parede. */
  dentro(r) { const C = this.at; return this.alvos().filter(t => t.alive && Math.hypot(t.x - C.x, t.z - C.z) <= r + (t.radius || .5) && Math.abs(t.y - C.y) < 7 && this.livre(t)); }
  /* a parede é medida dez vezes por segundo, não em cada passo */
  livre(t) { let v = this.visto.get(t.id); if (!v || this.time - v.em > .1) { const C = this.at; v = { em: this.time, ok: !blockedSegment({ x: C.x, y: C.y + 1, z: C.z }, { x: t.x, y: t.y + 1, z: t.z }, this.blocked) }; this.visto.set(t.id, v); } return v.ok; }
  golpe(r, dano, tipo) { const L = this.dentro(r), n = Math.round(dano * this.mul); for (const t of L) this.hit(n, t.id, tipo); this.pegos = Math.max(this.pegos, L.length); return L.length; }
  step(dt) {
    this.time += dt; this.age += dt; const A = this.age, C = this.at;
    if (this.phase === 'nasce') { if (A >= STORM.nasce) this.phaseTo('puxa'); return; }
    if (this.phase === 'puxa' || this.phase === 'aperta') {
      /* o puxão nasce fraco, cresce e nunca atravessa o centro; o giro leva o inimigo em curva, como água no ralo */
      const f = STORM.forca * (this.phase === 'aperta' ? 1.2 : Math.min(1, .35 + A / 1.1)); for (const t of this.dentro(STORM.raioPuxao * this.kPuxao)) { if (t.pesado) continue; const x = C.x - t.x, z = C.z - t.z, d = Math.hypot(x, z); if (d < .9) continue; const v = Math.min(d - .8, f * dt * (.45 + .55 * Math.min(1, d / 4))), g = .42 * Math.min(1, d / 3); this.puxa(t.id, (x / d - z / d * g) * v, (z / d + x / d * g) * v); }
      if (this.phase === 'puxa') { while (this.pulsos < STORM.pulsos && A >= (this.pulsos + 1) * STORM.puxa / STORM.pulsos - 1e-9) { this.pulsos++; const n = this.golpe(STORM.raioGolpe * this.kGolpe, STORM.pulso, 'vento'); this.event('pulso', { n: this.pulsos, pegos: n }); } if (A >= STORM.puxa) this.phaseTo('aperta'); }
      else if (A >= STORM.aperta) { this.golpe(STORM.raioGolpe * this.kGolpe, STORM.final, 'raio'); this.phaseTo('raio'); }
      return;
    }
    if (this.phase === 'raio') { if (A >= STORM.raio) this.phaseTo('some'); return; }
    if (this.phase === 'some' && A >= STORM.some) { this.active = false; this.phase = 'idle'; this.event('finish', this); }
  }
}
