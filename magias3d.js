/**
 * Mod 503 (E4) — o que muda na magia quando ela evolui: os dois caminhos do nível III e o final do nível IV.
 * As regras e os números estão em maestria.js. Aqui só se escuta os eventos de cada magia e se manda bater, puxar e brilhar.
 * O jogo entrega em `ctx`: alvos() · area(x,z,raio,dano,serve) · um(id,dano) · atordoa(id,seg) · puxa(id,dx,dz) · cura(k) · heroi() ·
 * chao(x,z) · fx() (evolucao3d) · explode({x,y,z,raio,paleta}) · corteDeVolta(ponto,dir,forca) · treme(k) · som(nome) · com(id,fn).
 */
import { MAGIAS, EFEITO as X, FINAL as F, temCaminho, temFinal, forcaDaMagia } from './maestria.js';

export function criaMagiasVivas(ms, ctx) {
  const fila = [], fogos = [], puxoes = []; let ponto = null, abatidos = new Set();
  const cam = (id, c) => temCaminho(ms, id, c), cor = id => MAGIAS[id].cor, depois = (t, f) => fila.push({ t, f });
  const area = (id, x, z, r, dano, serve) => ctx.com(id, () => ctx.area(x, z, r, dano * forcaDaMagia(ms, id), serve)), um = (id, alvo, dano) => ctx.com(id, () => ctx.um(alvo, dano * forcaDaMagia(ms, id)));
  const perto = (x, z, r) => ctx.alvos().filter(a => Math.hypot(a.x - x, a.z - z) - (a.radius || .5) <= r);
  function estoura(id, x, z, r, dano, paleta) { const y = ctx.chao(x, z); ctx.explode({ x, y: y + 1.2, z, gy: y, raio: r * 1.25, paleta, energia: id }); ctx.fx().onda(x, z, r * 1.15, cor(id), { alto: 1.8, dura: .6 }); ctx.treme(.18); ctx.som('estouro'); area(id, x, z, r, dano); }
  function chaoEmFogo(id, x, z, q) { for (let i = 0; i < 6; i++) { const a = i * 1.257, r = i === 5 ? 0 : q.raio * .62; ctx.fx().brasa(x + Math.cos(a) * r, z + Math.sin(a) * r, q.dura); } fogos.push({ id, x, z, r: q.raio, dano: q.dano, t: 0, n: 0, dura: q.dura }); }
  const atordoa = (x, z, r, dura, c) => { ctx.fx().onda(x, z, r, c, { alto: 2, dura: .7 }); for (const a of perto(x, z, r)) { ctx.atordoa(a.id, a.pesado ? .6 : dura); ctx.fx().clarao({ x: a.x, y: a.y + 1.2, z: a.z }, c, 2.4, .6); } };

  const FAZ = {
    magic(t, b) { if (t !== 'explode') return; const { x, z } = b.p; /* Mod 511: a explosão é da magia; o nível IV repete maior */ estoura('magic', x, z, cam('magic', 'laminas') ? X.laminas.raio : X.cerco.raio, X.cerco.dano, 'juizo'); if (temFinal(ms, 'magic')) depois(.38, () => estoura('magic', x, z, F.magic.raio, F.magic.dano, 'juizo')); },
    magic2(t, b, s) {
      if (t === 'impact' && b.heavy && cam('magic2', 'ampla')) { ctx.fx().onda(b.p.x, b.p.z, X.ampla.raio, cor('magic2'), { alto: .9, dura: .5 }); area('magic2', b.p.x, b.p.z, X.ampla.raio, X.ampla.dano); }
      if (t === 'finish' && temFinal(ms, 'magic2')) { const { x, z } = s.center, y = ctx.chao(x, z); ctx.cometa({ x, y, z }, .55, cor('magic2')); depois(.55, () => estoura('magic2', x, z, F.magic2.raio, F.magic2.dano, 'usura')); }
    },
    magic3(t, b, s) { if (t !== 'impact') return; const { x, z } = s.aim; if (cam('magic3', 'brasa')) chaoEmFogo('magic3', x, z, X.brasa); if (temFinal(ms, 'magic3')) depois(1.05, () => estoura('magic3', x, z, F.magic3.raio, F.magic3.dano, 'solar')); },
    skill_x_rupture(t, b, s) {
      if (t !== 'impact') return; const p = { ...s.at }, d = { ...s.dir };
      if (cam('skill_x_rupture', 'perfura')) for (const a of ctx.alvos()) { const dx = a.x - p.x, dz = a.z - p.z, f = dx * d.x + dz * d.z, l = Math.abs(dx * d.z - dz * d.x); if (a.id !== s.id && !a.foco && f > -9 && f < 8 && l < X.perfura.largura + (a.radius || .5)) depois(Math.max(0, f) / 16, () => um('skill_x_rupture', a.id, X.perfura.dano)); }
      if (cam('skill_x_rupture', 'volta')) depois(.3, () => ctx.corteDeVolta(p, d, X.volta.dano * forcaDaMagia(ms, 'skill_x_rupture')));
      if (temFinal(ms, 'skill_x_rupture')) depois(.55, () => estoura('skill_x_rupture', p.x, p.z, F.skill_x_rupture.raio, F.skill_x_rupture.dano, 'eclipse'));
    },
    skill_twin_portals(t, b, s) {
      const { x, z } = s.center || {};
      if (t === 'compress' && temFinal(ms, 'skill_twin_portals')) { ctx.fx().onda(x, z, F.skill_twin_portals.raio, cor('skill_twin_portals'), { alto: 1.4, dura: .45 }); puxoes.push({ x, z, t: 0 }); }
      if (t === 'burst' && cam('skill_twin_portals', 'larga')) ctx.fx().onda(x, z, X.larga.raio, cor('skill_twin_portals'), { alto: 2.2, dura: .7 });
      if (t === 'burst' && cam('skill_twin_portals', 'prisao')) atordoa(x, z, X.prisao.raio, X.prisao.dura, cor('skill_twin_portals'));
    },
    skill_judgment_dragon(t, b, s) {
      if (t === 'form' && cam('skill_judgment_dragon', 'rugido')) { const h = ctx.heroi(); ctx.som('rugido'); ctx.treme(.2); atordoa(h.x, h.z, X.rugido.raio, X.rugido.dura, cor('skill_judgment_dragon')); }
      if (t !== 'explode') return; const { x, z } = s.at;
      if (cam('skill_judgment_dragon', 'fornalha')) chaoEmFogo('skill_judgment_dragon', x, z, X.fornalha);
      if (temFinal(ms, 'skill_judgment_dragon')) depois(.75, () => estoura('skill_judgment_dragon', x, z, F.skill_judgment_dragon.raio, F.skill_judgment_dragon.dano, 'solar'));
    },
    skill_storm_eye(t, b, s) {
      const presos = r => perto(s.at.x, s.at.z, r * (s.kGolpe || 1));
      if (t === 'pulso' && b.n % 2 === 0 && cam('skill_storm_eye', 'raios')) { const L = presos(4.2), a = L[(b.n / 2) % Math.max(1, L.length)]; if (a) { ctx.fx().raio(a.x, a.z, cor('skill_storm_eye')); ctx.som('raio'); area('skill_storm_eye', a.x, a.z, X.raios.raio, X.raios.dano); } }
      if (t === 'raio' && temFinal(ms, 'skill_storm_eye')) presos(5.2).slice(0, 6).forEach((a, i) => depois(.35 + i * .1, () => { const v = ctx.alvos().find(q => q.id === a.id); if (!v) return; ctx.fx().raio(v.x, v.z, 0xffc84a); ctx.som('raio'); ctx.treme(.1); um('skill_storm_eye', v.id, F.skill_storm_eye.dano); }));
    },
    ultimate(t) { if (t === 'ascent') { abatidos = new Set(); ponto = null; } }
  };
  return {
    evento(id, t, b, sys) { FAZ[id]?.(t, b, sys); },
    /** Julgamento: muda o dano antes de bater. alvo: { id, x, z, vida (0 a 1) } */
    juizo(d, alvo) { ponto = { x: alvo.x, z: alvo.z }; if (cam('ultimate', 'clemencia') && !abatidos.has(alvo.id)) { abatidos.add(alvo.id); ctx.cura(X.clemencia.cura); } return cam('ultimate', 'sentenca') && alvo.vida < X.sentenca.vida ? Math.round(d * X.sentenca.dano) : d; },
    /** O herói voltou ao chão. */
    fimDoJuizo() { const p = ponto; ponto = null; if (p && temFinal(ms, 'ultimate')) depois(.35, () => estoura('ultimate', p.x, p.z, F.ultimate.raio, F.ultimate.dano, 'juizo')); },
    tick(dt) {
      for (let i = fila.length - 1; i >= 0; i--) if ((fila[i].t -= dt) <= 0) fila.splice(i, 1)[0].f();
      for (let i = fogos.length - 1; i >= 0; i--) { const f = fogos[i]; f.t += dt; while (f.n < Math.floor(Math.min(f.t, f.dura) / .8)) { f.n++; area(f.id, f.x, f.z, f.r, f.dano); } if (f.t >= f.dura) fogos.splice(i, 1); }
      for (let i = puxoes.length - 1; i >= 0; i--) { const p = puxoes[i], P = F.skill_twin_portals, k = Math.min(dt, .4 - p.t); p.t += dt; for (const a of perto(p.x, p.z, P.raio)) { if (a.pesado) continue; const dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz); if (d > 1.2) { const v = Math.min(d - 1.1, P.forca / .4 * Math.max(0, k)); ctx.puxa(a.id, dx / d * v, dz / d * v); } } if (p.t >= .4) puxoes.splice(i, 1); }
    },
    limpa() { fila.length = fogos.length = puxoes.length = 0; ponto = null; },
    get vivos() { return fila.length + fogos.length + puxoes.length; }
  };
}
