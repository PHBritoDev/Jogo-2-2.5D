/**
 * Mod 500 — o que aparece na noite da estalagem (Ato III): braseiros, tábuas na porta e o anel de calor do fogo.
 * Os modelos são do CercoKit.glb (Blender); o fogo é o das labaredas do Coliseu. Nenhuma luz nova: mudar o número de luzes
 * recompila todo shader no meio da luta. As regras ficam em cerco3.js.
 */
import { buildBraseiros } from './coliseu-vida3d.js';
import { BRASEIROS, CERCO } from './cerco3.js';

const BOCA = 1.12; // altura da boca do braseiro do kit

/** inn = {x, z, yaw, d} (d = meia profundidade da casa); onde(u, v) → ponto do mundo; heightAt = chão. */
export function createCerco3D(THREE, { heightAt, onde, inn, low = false } = {}) {
  const root = new THREE.Group(); root.name = 'cerco-estalagem';
  const time = { value: 0 }, solids = [];
  const naFrente = (lado, z) => ({ x: inn.x + Math.cos(inn.yaw) * lado + Math.sin(inn.yaw) * z, z: inn.z - Math.sin(inn.yaw) * lado + Math.cos(inn.yaw) * z });
  const porta = { ...naFrente(0, inn.d + .7), y: 0 };
  porta.y = heightAt(porta.x, porta.z);
  const anelG = new THREE.RingGeometry(CERCO.fogoRaio - .16, CERCO.fogoRaio, 64).rotateX(-Math.PI / 2);
  const fogos = BRASEIROS.map(({ u, v }, i) => {
    const p = onde(u, v), y = heightAt(p.x, p.z), g = buildBraseiros(THREE, [{ x: 0, y: 0, z: 0 }], time);
    g.children[0].visible = false; // a bacia do Coliseu sai; fica a do kit
    g.position.set(p.x, y + (BOCA - 1.02), p.z); g.visible = false; root.add(g);
    const anel = new THREE.Mesh(anelG, new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    anel.position.set(p.x, y + .09, p.z); anel.visible = false; root.add(anel);
    solids.push({ x: p.x, z: p.z, r: .75 });
    return { i, x: p.x, y, z: p.z, g, anel, aceso: false, k: 0 };
  });
  const tabuas = []; let mostrar = true;
  // tábuas em xis, cada uma num ângulo, como quem prega com pressa
  const POSE = [[0, 1.05, .05], [0, 1.72, -.09], [0, .52, .11], [0, 1.4, -.34], [0, .95, .42]];
  return {
    root, solids, porta, fogos,
    addKit(kit) {
      const novo = n => { const o = kit[n].clone(); o.traverse(m => { if (m.isMesh) { m.castShadow = !low; m.receiveShadow = true; } }); return o; };
      for (const f of fogos) { const o = novo('Braseiro'); o.position.set(f.x, f.y, f.z); o.rotation.y = f.i * 1.3; root.add(o); }
      POSE.forEach(([lado, y, giro], i) => { const p = naFrente(lado, inn.d + .24 + i * .035), o = novo('Tabua'); o.position.set(p.x, porta.y + y + .15, p.z); o.rotation.set(0, inn.yaw, giro, 'YXZ'); o.visible = false; root.add(o); tabuas.push(o); });
    },
    mostra(on) { mostrar = !!on; root.visible = mostrar; },
    acende(i, on) { const f = fogos[i]; if (f) f.aceso = !!on; },
    /** n tábuas na porta (0 a 5). */
    prega(n) { tabuas.forEach((o, i) => { o.visible = i < n; }); },
    solidAt(x, z, pad = .3) { if (!mostrar) return false; for (const o of solids) { const dx = x - o.x, dz = z - o.z, r = o.r + pad; if (dx * dx + dz * dz < r * r) return true; } return false; },
    tick(dt, t) {
      time.value = t;
      for (const f of fogos) { f.k += ((f.aceso ? 1 : 0) - f.k) * Math.min(1, dt * 3); f.g.visible = f.k > .02; f.g.scale.set(1, Math.max(.05, f.k), 1); f.anel.visible = f.k > .02; f.anel.material.opacity = f.k * (.34 + .1 * Math.sin(t * 2.2 + f.i)); }
    }
  };
}

/** Quadro pequeno da noite: a porta, o óleo e o tempo de folga. Só mexe no DOM quando algo muda. */
export function createCercoHud(pai = document.body) {
  const el = document.createElement('div'); el.id = 'cerco-hud'; el.hidden = true; el.setAttribute('role', 'status');
  el.innerHTML = '<div class="cerco-ondas"><i></i><i></i><i></i><i></i></div><div class="cerco-porta"><span>PORTA</span><b><u></u></b></div><div class="cerco-oleo"><span>ÓLEO</span><em>0</em></div><div class="cerco-folga"></div>';
  pai.appendChild(el);
  const q = s => el.querySelector(s), ondas = [...el.querySelectorAll('.cerco-ondas i')], barra = q('u'), oleo = q('em'), folga = q('.cerco-folga'); let antes = '';
  return {
    el,
    mostra(c, on) {
      const s = !on ? '' : [c.onda, c.fase, Math.round(c.porta), c.oleo, Math.ceil(c.resta)].join('|'); if (s === antes) return; antes = s;
      el.hidden = !on; if (!on) return;
      ondas.forEach((i, k) => { i.className = k < c.onda || c.fase === 'fim' ? 'feita' : k === c.onda && c.fase === 'luta' ? 'agora' : ''; });
      barra.style.transform = 'scaleX(' + Math.max(0, c.porta / CERCO.porta).toFixed(3) + ')'; el.classList.toggle('perigo', c.fase === 'luta' && c.porta <= 35);
      oleo.textContent = c.oleo; folga.textContent = c.fase === 'folga' ? 'Próxima onda em ' + Math.ceil(c.resta) + ' s' : ''; folga.hidden = c.fase !== 'folga';
    },
    remove() { el.remove(); }
  };
}
