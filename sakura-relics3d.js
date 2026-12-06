/**
 * MOD 394 — Ato III: os desvios levavam a lugares bonitos, mas vazios ("caminhos que não levam a nada").
 * Cada desvio agora termina num RELICÁRIO dos peregrinos: brilha de longe (chamariz), dá moedas/XP uma única vez
 * e conta um fragmento do que aconteceu com a Primavera — narrativa ambiental, sem mudar o roteiro principal.
 * Malha própria e leve (8 caixas por relicário, materiais compartilhados), nenhum download.
 */
import { DETOURS, TRAIL_SITES } from './sakura-route3d.js';

export const RELIC_STORE = 'seven-sins-3d-relicario-ato3-';

/** Um relicário por desvio, na clareira do marco do desvio (gruta, torre, mirante…), entre o marco e a trilha. */
export const SAKURA_RELICS = Object.freeze([
  { coins: 8, line: 'Um amuleto de raiz trançada. "Plantamos uma árvore para cada criança que partiu para o norte. Nenhuma voltou para vê-las florir."' },
  { coins: 9, line: 'Um espelho de prata voltado para a lua. Atrás dele, riscado: "Ela vinha olhar a lua aqui todas as noites — até a noite em que o céu ficou sem ela."' },
  { coins: 8, line: 'Lanternas apagadas, uma ainda morna. "Acendemos uma por quem se perdeu no inverno. Este ano faltou óleo para tantas."' },
  { coins: 10, line: 'Penas de andorinha num ninho de seda. "Elas sabem quando o frio vem. Partiram três semanas antes do Bispo atravessar a ponte."' },
  { coins: 10, line: 'Uma flor de cerejeira prensada num livro de orações. "A última flor da estação. Quem a guardar vai lembrar como era a primavera."' },
  { coins: 9, line: 'Um machado cravado num toco e um cobertor dobrado. "Lenha para quem subir. Ninguém deveria morrer de frio no caminho do Trono."' },
  { coins: 12, line: 'Cristais que guardam a luz do dia por horas. Gravado na rocha: "O gelo não mata o que é lembrado."' },
  { coins: 11, line: 'Registros dos vigias, folhas presas por gelo. A última anotação: "Sete sombras passaram sem pegadas na neve. Fechamos a ponte tarde demais."' },
  { coins: 12, line: 'Uma luneta apontada para o poente e um bilhete: "Daqui se vê a cidade inteira. Se a vir acesa de novo, alguém venceu."' }
].map((r, i) => {
  const d = DETOURS[i], site = TRAIL_SITES[i], pts = d.points;
  let bx = pts[0].x, bz = pts[0].z, bd = Infinity;
  for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k], dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((site.x - a.x) * dx + (site.z - a.z) * dz) / l2)), x = a.x + dx * t, z = a.z + dz * t, dd = Math.hypot(site.x - x, site.z - z);
    if (dd < bd) { bd = dd; bx = x; bz = z; } }
  const ux = (bx - site.x) / (bd || 1), uz = (bz - site.z) / (bd || 1), k = Math.min(6.5, Math.max(4.5, bd * .55));
  // entre o marco e a trilha: visível de quem passa, fora do marco e fora da linha de caminhada
  return Object.freeze({ id: 'r' + i, name: d.name, x: site.x + ux * k, z: site.z + uz * k, yaw: Math.atan2(ux, uz), pathGap: bd, ...r });
}));

/** Distância horizontal para abrir (andar até encostar). */
export const RELIC_OPEN_R = 1.9;
/** Distância a partir da qual o brilho chama a atenção (e o aviso aparece uma vez por visita). */
export const RELIC_HINT_R = 22;

export function nearestRelic(x, z, list = SAKURA_RELICS) {
  let best = null, bd = Infinity;
  for (const r of list) { const d = Math.hypot(x - r.x, z - r.z); if (d < bd) { bd = d; best = r; } }
  return best ? { relic: best, d: bd } : null;
}

export function createSakuraRelics(THREE, { heightAt }) {
  const group = new THREE.Group(); group.name = 'relicarios-ato3';
  const wood = new THREE.MeshStandardMaterial({ color: 0x5b3a26, roughness: .82 });
  const trim = new THREE.MeshStandardMaterial({ color: 0xc89b45, roughness: .38, metalness: .65 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x8f8a86, roughness: .95 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xffd7a0, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending });
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const G = { base: box(1.5, .28, 1.1), body: box(1.05, .52, .66), lid: box(1.09, .2, .7), band: box(.08, .56, .7), lock: box(.16, .2, .05), beam: new THREE.CylinderGeometry(.05, .5, 7, 10, 1, true) };
  G.beam.translate(0, 3.5, 0);
  const items = [];
  for (const r of SAKURA_RELICS) {
    const y = heightAt(r.x, r.z), g = new THREE.Group(); g.position.set(r.x, y - .06, r.z); g.rotation.y = r.yaw;
    const add = (geo, mat, x, yy, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, yy, z); m.castShadow = mat !== glowMat; m.receiveShadow = true; g.add(m); return m; };
    add(G.base, stone, 0, .14, 0); add(G.body, wood, 0, .54, 0); add(G.band, trim, -.36, .55, 0); add(G.band, trim, .36, .55, 0); add(G.lock, trim, 0, .62, .35);
    const lidPivot = new THREE.Group(); lidPivot.position.set(0, .8, -.35); g.add(lidPivot);
    const lid = new THREE.Mesh(G.lid, wood); lid.position.set(0, .1, .35); lid.castShadow = true; lidPivot.add(lid);
    const beam = add(G.beam, glowMat.clone(), 0, .8, 0); beam.renderOrder = 4;
    const light = new THREE.PointLight(0xffc98a, 0, 7, 2); light.position.set(0, 1.3, 0); g.add(light);
    group.add(g); items.push({ r, g, lidPivot, beam, light, opened: false, open: 0 });
  }
  function setOpened(id, v) { const it = items.find(i => i.r.id === id); if (it) { it.opened = !!v; if (v) it.open = Math.max(it.open, .999); } }
  /** px,pz: herói; t: segundos. Brilho pulsa até abrir; a tampa gira ao abrir. Luz só perto (orçamento mobile). */
  function update(t, px, pz, dt = 1 / 60) {
    for (const it of items) {
      const d = Math.hypot(px - it.r.x, pz - it.r.z);
      it.g.visible = d < 260;
      if (!it.g.visible) continue;
      if (it.opened && it.open < 1) it.open = Math.min(1, it.open + dt * 1.6);
      it.lidPivot.rotation.x = -1.9 * (1 - (1 - it.open) ** 3);
      const pulse = .5 + .5 * Math.sin(t * 2.1 + it.r.x);
      it.beam.material.opacity = it.opened ? Math.max(0, .45 * (1 - it.open * 1.4)) : .22 + .18 * pulse;
      it.beam.visible = it.beam.material.opacity > .01;
      it.light.intensity = d < 40 ? (it.opened ? .6 * (1 - it.open) : 1.1 + .5 * pulse) : 0;
    }
  }
  return { group, items, setOpened, update };
}
