/** Mod 511 — Cerco: um toque só. As espadas descem em volta do alvo, param um instante, partem todas juntas e o lugar explode.
 *  Simulação pura; quem acerta, quem explode e quem desenha é o jogo. Caminho Guarda: duas espadas ficam com o herói e seguram golpes. */
export const SIEGE = Object.freeze({ count: 5, radius: 3.1, salva: .95, recuo: .14, puxa: .5, flight: .34, fila: .026, hitRadius: .85, guarda: 8, guardaRaio: 1.15 });
const copy = p => ({ x: p.x, y: p.y, z: p.z }), distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
export function formationPoint(target, i, time = 0, n = 5) { const a = i * Math.PI * 2 / n; return { x: target.x + Math.sin(a) * SIEGE.radius, y: target.y + .45 + Math.sin(time * 2 + i) * .09, z: target.z + Math.cos(a) * SIEGE.radius }; }
/** Onde a espada de guarda fica: gira devagar em volta do herói, na altura do peito. */
export function guardPoint(heroi, i, time) { const a = time * 1.9 + i * Math.PI; return { x: heroi.x + Math.sin(a) * SIEGE.guardaRaio, y: (heroi.y || 0) + 1.75 + Math.sin(time * 2.4 + i) * .07, z: heroi.z + Math.cos(a) * SIEGE.guardaRaio }; }
export class CelestialSiege {
  constructor({ hit = () => {}, blocked = () => false, event = () => {} } = {}) { Object.assign(this, { hit, blocked, event, active: false, blades: [], time: 0 }); }
  start(target, damage = 14, { n = SIEGE.count, guarda = 0, heroi = null } = {}) {
    if (this.atacando || !target?.alive) return false;
    this.targetId = target.id; this.damage = damage; this.time = 0; this.active = true; this.n = n; this.partiu = this.explodiu = false; this.centro = copy(target);
    this.blades = Array.from({ length: n }, (_, i) => ({ i, n, phase: 'ready', p: formationPoint(target, i, 0, n), age: 0, hit: false }));
    if (heroi) for (let g = 0; g < guarda; g++) this.blades.push({ i: n + g, n, g, phase: 'guarda', p: guardPoint(heroi, g, 0), age: 0 });
    this.event('summon'); return true;
  }
  /** Ainda há espada para acertar (as de guarda não contam: elas só protegem). */
  get atacando() { return this.active && !this.explodiu; }
  get guardas() { return this.active ? this.blades.filter(b => b.phase === 'guarda').length : 0; }
  quebra() { const b = this.active && this.blades.filter(b => b.phase === 'guarda').at(-1); if (!b) return null; b.phase = 'gone'; this.event('guarda', b); return b; }
  cancel() { if (!this.active) return; this.active = false; this.blades.forEach(b => b.phase = 'gone'); this.event('cancel'); }
  update(dt, target, { paused = false, valid = true, heroi = null } = {}) {
    if (!this.active || paused) return; dt = Math.max(0, dt); if (!valid) { this.cancel(); return; }
    this.time += dt; const vivo = !!target?.alive && target.id === this.targetId;
    if (!this.partiu) {
      if (!vivo) { this.cancel(); return; }
      if (this.time >= SIEGE.salva) { // todas na mesma hora
        this.partiu = true;
        for (const b of this.blades) if (b.phase === 'ready') {
          const dx = target.x - b.p.x, dy = target.y - b.p.y, dz = target.z - b.p.z, d = Math.hypot(dx, dy, dz) || 1, h = Math.hypot(dx, dz) || 1;
          b.phase = 'flight'; b.age = 0; b.pose = copy(b.p); b.from = { x: b.p.x - dx / d * SIEGE.puxa, y: b.p.y - dy / d * SIEGE.puxa + .12, z: b.p.z - dz / d * SIEGE.puxa }; b.aim = copy(target);
          b.control = { x: (b.p.x + target.x) / 2 - dz / h * .5, y: (b.p.y + target.y) / 2 + .25, z: (b.p.z + target.z) / 2 + dx / h * .5 };
        }
        this.event('launch', this.blades[0]);
      }
    }
    for (const b of this.blades) {
      if (b.phase === 'ready') { b.p = formationPoint(target, b.i, this.time, this.n); this.centro = copy(target); continue; }
      if (b.phase === 'guarda') { if (this.time > SIEGE.guarda || !heroi) b.phase = 'gone'; else b.p = guardPoint(heroi, b.g, this.time); continue; }
      if (b.phase !== 'flight') continue; b.age += dt;
      /* a espada acompanha quem anda ou voa; um dash (salto de mais de 1 m) ainda escapa */
      if (vivo && !b.lost) { const dx = target.x - b.aim.x, dy = target.y - b.aim.y, dz = target.z - b.aim.z, l = Math.hypot(dx, dy, dz), k = l > 0 ? Math.min(1, 12 * dt / l) : 0; if (l > 1) b.lost = true; else { b.aim.x += dx * k; b.aim.y += dy * k; b.aim.z += dz * k; } }
      const t0 = SIEGE.recuo + b.i * SIEGE.fila, r = Math.min(1, b.age / t0);
      if (b.age < t0) { const e = 1 - (1 - r) * (1 - r); b.p = { x: b.pose.x + (b.from.x - b.pose.x) * e, y: b.pose.y + (b.from.y - b.pose.y) * e, z: b.pose.z + (b.from.z - b.pose.z) * e }; continue; }
      const u = Math.min(1, (b.age - t0) / SIEGE.flight), t = u * u, one = 1 - t, q = k => one * one * b.from[k] + 2 * one * t * b.control[k] + t * t * b.aim[k], next = { x: q('x'), y: q('y'), z: q('z') };
      // Varre a cada 8 cm: não atravessa parede fina nem com poucos quadros por segundo.
      const steps = Math.max(1, Math.ceil(distance(next, b.p) / .08)), prev = copy(b.p);
      for (let k = 0; k <= steps; k++) {
        const f = k / steps, p = { x: prev.x + (next.x - prev.x) * f, y: prev.y + (next.y - prev.y) * f, z: prev.z + (next.z - prev.z) * f }; b.p = p;
        if (this.blocked(p)) { b.phase = 'gone'; b.parede = true; this.event('blocked', b); break; }
        if (vivo && target.alive && distance(p, target) <= SIEGE.hitRadius) { b.phase = 'gone'; b.hit = true; this.centro = copy(target); this.hit(this.damage, this.targetId); this.event('impact', b); break; }
      }
      if (b.phase === 'flight' && u === 1) { b.phase = 'gone'; this.centro = copy(b.aim); this.event('miss', b); }
    }
    if (this.partiu && !this.explodiu && this.blades.every(b => b.phase === 'gone' || b.phase === 'guarda')) { this.explodiu = true; if (this.blades.some(b => b.g === undefined && !b.parede)) this.event('explode', { p: copy(this.centro) }); }
    if (this.active && this.explodiu && !this.guardas) { this.active = false; this.event('finish'); }
  }
}
