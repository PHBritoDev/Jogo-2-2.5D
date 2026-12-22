import { createChamas } from './chamas3d.js';
import { createVortice } from './vortice3d.js';
/**
 * Mod 468 — Espada do Círculo. Estava à venda desde o Ato IV e não fazia nada desde que a Fênix ganhou a versão atual.
 * Agora é o aprimoramento dela: quando a fênix cai, abre-se um vórtice dourado no chão e a Espada do Chamado, gigante, sobe
 * por ele. Usa a mesma espada que o herói carrega (cópia), o fogo e o vórtice dos outros poderes.
 */
export const CIRCULO = Object.freeze({ espera: .7, abre: .30, sobe: .16, fica: 1.15, desce: .45, dano: 60, raio: 3 });
const TOTAL = CIRCULO.abre + CIRCULO.sobe + CIRCULO.fica + CIRCULO.desce, ALTO = 6.6;
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/** Quanto da espada está fora do chão em cada instante (0..1, com um leve passo a mais na saída). */
export function saidaDaEspada(t) { const a = t - CIRCULO.abre; if (a < 0) return 0; if (a < CIRCULO.sobe) return 1.06 * (1 - Math.pow(1 - a / CIRCULO.sobe, 3)); const b = a - CIRCULO.sobe - CIRCULO.fica; return b < 0 ? 1 + .06 * Math.exp(-(a - CIRCULO.sobe) * 9) : 1 - suave(b / CIRCULO.desce); }

export function createEspadaCirculo(T, scene, { ground = () => 0, bate = () => {} } = {}) {
  const root = new T.Group(); root.name = 'EspadaDoCirculo'; root.visible = false; scene.add(root);
  const chamas = createChamas(T, root, { max: 200 }), circ = createVortice(T, root, { cor: 'ouro', giro: 1.4, chao: true, ordem: 8 }); circ.mesh.rotation.x = -Math.PI / 2; circ.mesh.scale.setScalar(2.6); circ.mesh.material.polygonOffset = true; circ.mesh.material.polygonOffsetFactor = -4;
  const suporte = new T.Group(); root.add(suporte); let espada = null, on = false, t = 0, bateu = false, gy = 0, conta = 0; const al = Math.random, P = { x: 0, z: 0 };
  /* a espada do herói tem o cabo para cima e a ponta para baixo; aqui ela nasce de ponta para cima, do tamanho de uma casa */
  function setEspada(orig) { if (espada || !orig) return; espada = orig.clone(true); espada.position.set(0, 0, 0); espada.rotation.set(0, 0, 0); espada.scale.setScalar(1); espada.visible = true; espada.traverse(o => { if (o.isMesh) { o.castShadow = false; o.visible = true; /* aço aceso: a mesma espada, em brasa dourada */ o.material = o.material.clone(); if (o.material.emissive) { o.material.emissive.setRGB(1, .52, .12); o.material.emissiveMap = o.material.map || null; o.material.emissiveIntensity = .38; } } });
    const caixa = new T.Box3(), v = new T.Vector3(); espada.updateMatrixWorld(true); caixa.setFromObject(espada); caixa.getSize(v); { const e = ALTO / Math.max(.1, v.y); espada.scale.set(e * 1.75, e, e * 1.75); } /* mais larga que a de mão: deste tamanho, na proporção original, vira um palito */ espada.rotation.z = Math.PI; espada.updateMatrixWorld(true); caixa.setFromObject(espada); caixa.getCenter(v); espada.position.set(-v.x, -caixa.min.y, -v.z); suporte.add(espada); }
  return { root, setEspada, get ativa() { return on; },
    solta(x, z, frente = 0) { P.x = x; P.z = z; gy = ground(x, z); on = true; t = -CIRCULO.espera; /* deixa o fogo da queda abrir antes */ bateu = false; chamas.clear(); circ.mesh.position.set(x, gy + .1, z); suporte.position.set(x, gy - ALTO, z); suporte.rotation.set(0, frente + .38, -.05) /* a folha larga virada para quem joga */; root.visible = true; },
    update(dt, leve = false) { if (!on) return; t += dt; if (t < 0) { suporte.visible = false; circ.some(); return; } const s = saidaDaEspada(t), some = t > TOTAL - CIRCULO.desce ? 1 - suave((t - TOTAL + CIRCULO.desce) / CIRCULO.desce) : 1;
      circ.set(t * 1.6, suave(t / CIRCULO.abre), some); suporte.visible = !!espada && s > .005; suporte.position.y = gy - ALTO * 1.02 + ALTO * .84 * s;
      conta += dt * (leve ? 60 : 130); let k = Math.min(6, conta | 0); conta -= conta | 0; const subindo = t > CIRCULO.abre && t < CIRCULO.abre + CIRCULO.sobe + .1;
      while (k--) { const a = al() * 6.283, r = subindo ? .5 + al() * .8 : 1.2 + al() * 1.2; chamas.solta(P.x + Math.cos(a) * r, gy + .1, P.z + Math.sin(a) * r, { cor: 'ouro', vx: subindo ? Math.cos(a) * 4 : -Math.sin(a) * 2.4, vz: subindo ? Math.sin(a) * 4 : Math.cos(a) * 2.4, vy: subindo ? 7 + al() * 8 : 1 + al() * 2, vida: .35 + al() * .4, de: .35, ate: subindo ? 1 : .6, sobe: 2, estica: 1.8, chao: gy }); }
      if (s > .5 && some > .3) { if (al() < (leve ? .35 : .8)) { const h = al() * ALTO * .8 * s, l = al() * 2 - 1, y = suporte.rotation.y, w = .5 * (1 - h / ALTO * .6) * l; chamas.solta(P.x + Math.cos(y) * w, gy + h, P.z - Math.sin(y) * w, { cor: 'ouro', vx: Math.cos(y) * l * 1.2, vz: -Math.sin(y) * l * 1.2, vy: 1 + al() * 2.4, vida: .22 + al() * .25, de: .14, ate: .3 + al() * .25, sobe: 1.5, estica: 1.6, chao: gy }); } }
      if (!bateu && t >= CIRCULO.abre + CIRCULO.sobe * .5) { bateu = true; bate(P.x, P.z); }
      chamas.update(dt); if (t > TOTAL + .3) { on = false; root.visible = false; chamas.clear(); circ.some(); } },
    clear() { on = false; root.visible = false; chamas.clear(); circ.some(); }, dispose() { scene.remove(root); chamas.dispose(); circ.dispose(); } };
}
