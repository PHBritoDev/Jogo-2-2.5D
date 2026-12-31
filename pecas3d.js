/**
 * Mod 545 (G4) — a peça que cai do inimigo: salta do corpo, pousa com um facho da cor da qualidade e voa para o herói.
 * As pinturas são de assets/ui/materiais. A cor do facho conta a qualidade antes de ler o nome (Genshin Impact, Diablo).
 */
import { material } from './materiais.js';
const COR = [0, 0xdfe6ee, 0x4aa8ff, 0xffb02e];
export function criaPecas3D(T, cena, { chao, aoPegar, som }) {
  const vivos = [], tx = new Map(), L = new T.TextureLoader();
  const pinta = id => { if (!tx.has(id)) { const t = L.load('./assets/ui/materiais/' + id + '.webp'); t.colorSpace = T.SRGBColorSpace; tx.set(id, t); } return tx.get(id); };
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'), im = g.createImageData(64, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) { const u = Math.abs(x / 31.5 - 1), v = 1 - y / 255, a = Math.pow(Math.max(0, 1 - u), 2.6) * Math.pow(1 - v, 1.5) + Math.pow(Math.max(0, 1 - u * 5), 1.4) * Math.pow(1 - v, .7) * .7, k = (y * 64 + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = Math.min(255, a * 255); }
  g.putImageData(im, 0, 0); const facho = new T.CanvasTexture(c), plano = new T.PlaneGeometry(1, 1).translate(0, .5, 0);
  const tira = p => { cena.remove(p.icone, p.luz); p.icone.material.dispose(); p.luz.material.dispose(); };
  return {
    get vivos() { return vivos.length; },
    solta(id, n, x, y, z) {
      const m = material(id); if (!m) return; const a = Math.random() * 6.283, v = 1.4 + Math.random() * 1.5;
      const icone = new T.Sprite(new T.SpriteMaterial({ map: pinta(id), transparent: true, depthWrite: false, fog: false, toneMapped: false })), luz = new T.Mesh(plano, new T.MeshBasicMaterial({ map: facho, color: COR[m.q], transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, toneMapped: false }));
      icone.scale.setScalar(.01); icone.renderOrder = 14; luz.renderOrder = 13; cena.add(icone, luz);
      vivos.push({ id, n, icone, luz, t: 0, x, y: y + 1.1, z, vx: Math.cos(a) * v, vy: 4.6 + Math.random(), vz: Math.sin(a) * v, voa: 0, q: m.q, espera: .95 + vivos.length % 5 * .13, pousou: false });
    },
    /** alvo = o herói; ele só recebe a peça quando ela chega. */
    quadro(dt, alvo, cam) {
      for (let i = vivos.length - 1; i >= 0; i--) {
        const p = vivos[i]; p.t += dt;
        if (!p.voa) {
          if (!p.pousou) { p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const h = chao(p.x, p.z) + .55; if (p.y < h) { p.y = h; if (p.vy < -2.5) { p.vy *= -.34; p.vx *= .4; p.vz *= .4; } else p.pousou = true; } }
          const d = Math.hypot(alvo.x - p.x, alvo.z - p.z); if (p.t > p.espera && (d < 24 || p.t > 25)) p.voa = .001;
        } else {
          p.voa += dt; const k = Math.min(1, dt * (3 + p.voa * 16)); p.x += (alvo.x - p.x) * k; p.y += (alvo.y + 1.15 - p.y) * k; p.z += (alvo.z - p.z) * k;
          if (Math.hypot(alvo.x - p.x, alvo.z - p.z) < .5 || p.voa > 1.6) { tira(p); vivos.splice(i, 1); som?.(p.q); aoPegar(p.id, p.n); continue; }
        }
        const s = (.62 + .1 * p.q) * Math.min(1, p.t * 5) * (p.voa ? Math.max(.35, 1 - p.voa * .7) : 1); p.icone.scale.setScalar(s); p.icone.position.set(p.x, p.y + (p.pousou && !p.voa ? Math.sin(p.t * 3.2) * .06 : 0), p.z);
        const o = p.luz.material; o.opacity += ((p.pousou && !p.voa ? .62 : 0) - o.opacity) * Math.min(1, dt * 9); p.luz.visible = o.opacity > .01; if (p.luz.visible) { p.luz.position.set(p.x, p.y - .5, p.z); p.luz.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); p.luz.scale.set(.5 + .16 * p.q, 1.9 + 1.1 * p.q, 1); }
      }
    },
    limpa() { for (const p of vivos.splice(0)) { tira(p); aoPegar(p.id, p.n); } }
  };
}
/** A lista de quem acabou de entrar na bolsa: junta iguais e some sozinha. */
export function criaListaPeca(doc = document) {
  const ul = doc.createElement('ul'); ul.id = 'peca-lista'; ul.setAttribute('aria-live', 'polite'); doc.body.append(ul); const linhas = new Map();
  return { poe(id, n) {
    const m = material(id); if (!m) return; let l = linhas.get(id);
    if (!l) { const li = doc.createElement('li'), im = doc.createElement('img'), b = doc.createElement('b'), s = doc.createElement('span'); li.className = 'q' + m.q; im.src = './assets/ui/materiais/' + id + '.webp'; im.alt = ''; b.textContent = m.nome; li.append(im, b, s); ul.append(li); l = { li, s, n: 0, fim: 0 }; linhas.set(id, l); }
    const caixa = doc.getElementById('quest-box')?.getBoundingClientRect(), H = doc.defaultView?.innerHeight || 0; // Mod 561: a lista desce quando o painel da missão está comprido
    if (caixa && H) ul.style.top = Math.round(Math.min(H - 150, Math.max(H * .52, caixa.bottom + 10))) + 'px';
    l.n += n; l.s.textContent = '×' + l.n; clearTimeout(l.fim); l.fim = setTimeout(() => { l.li.classList.add('vai'); linhas.delete(id); setTimeout(() => l.li.remove(), 420); }, 3200);
  } };
}
