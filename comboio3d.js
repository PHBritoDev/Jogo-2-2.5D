/**
 * Mod 499 — Ato II: o que se vê da perseguição e da fuga. As carroças de prisioneiros usam só modelos do criador
 * (Carroça.glb sem a cabine, JaulaRitualAto1.glb no lugar dela, Cavalo.glb puxando); nenhuma peça é desenhada por código.
 * A nuvem do vulcão e as pedras em brasa são efeitos (sprites e partículas), sem luz nova na cena.
 * Regras e lugares: comboio2.js.
 */
import { criaCavalo } from './cavalo3d.js';

const COMP = 4.4, PISO = 1.19; // comprimento da carroça e altura do assoalho, em metros

/** Separa a Carroça.glb em chassi e quatro rodas (peças soltas da malha) e joga fora a cabine de madeira e a lona. */
export function parteCarroca(T, geo) {
  const P = geo.attributes.position, I = geo.index.array, id = new Map(), w = new Uint32Array(P.count);
  for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * 2000) + ',' + Math.round(P.getY(i) * 2000) + ',' + Math.round(P.getZ(i) * 2000); let n = id.get(k); if (n === undefined) id.set(k, n = id.size); w[i] = n; }
  const pai = Uint32Array.from({ length: id.size }, (_, i) => i), raiz = x => { while (pai[x] !== x) x = pai[x] = pai[pai[x]]; return x; };
  for (let i = 0; i < I.length; i += 3) { pai[raiz(w[I[i]])] = raiz(w[I[i + 1]]); pai[raiz(w[I[i + 1]])] = raiz(w[I[i + 2]]); }
  const partes = new Map();
  for (let i = 0; i < I.length; i += 3) { const r = raiz(w[I[i]]); let o = partes.get(r); if (!o) partes.set(r, o = { t: [], a: [9, 9, 9], b: [-9, -9, -9] });
    for (let q = 0; q < 3; q++) { const n = I[i + q], v = [P.getX(n), P.getY(n), P.getZ(n)]; o.t.push(n); for (let a = 0; a < 3; a++) { o.a[a] = Math.min(o.a[a], v[a]); o.b[a] = Math.max(o.b[a], v[a]); } } }
  const lista = [...partes.values()], aros = lista.filter(o => o.t.length > 1500 && (o.a[2] > .2 || o.b[2] < -.2)).map(o => ({ x: (o.a[0] + o.b[0]) / 2, y: (o.a[1] + o.b[1]) / 2, z: (o.a[2] + o.b[2]) / 2, r: (o.b[1] - o.a[1]) / 2, t: [] })), chassi = [];
  for (const o of lista) {
    const cx = (o.a[0] + o.b[0]) / 2, cy = (o.a[1] + o.b[1]) / 2, cz = (o.a[2] + o.b[2]) / 2;
    const aro = aros.find(r => Math.abs(cz - r.z) < .05 && Math.abs(cz) > .17 && Math.hypot(cx - r.x, cy - r.y) < r.r * .5 && o.b[1] <= r.y + r.r + .01);
    if (aro) aro.t.push(...o.t); else if (o.b[1] <= -.13 || o.b[0] < -.2 && o.b[1] < .1) chassi.push(...o.t);
  }
  const corta = (t, c) => { const g = new T.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) { const A = geo.attributes[n], s = A.itemSize, d = new Float32Array(t.length * s); t.forEach((v, i) => { for (let k = 0; k < s; k++) d[i * s + k] = A.array[v * s + k] - (n === 'position' && c ? [c.x, c.y, c.z][k] : 0); }); g.setAttribute(n, new T.BufferAttribute(d, s)); } return g; };
  return { chassi: corta(chassi), rodas: aros.map(r => ({ ...r, geo: corta(r.t, r) })) };
}

/** Fábrica: carrega os modelos uma vez e monta quantas carroças precisar. */
export async function carregaCarrocas(T, loader, clona, { sombra = true } = {}) {
  const [c, j, h, a] = await Promise.all(['Carroça.glb', 'JaulaRitualAto1.glb', 'Cavalo.glb', 'ArreiosCavalo.glb'].map(f => loader.loadAsync('./' + f)));
  let malha = null; c.scene.traverse(o => { if (o.isMesh && !malha) malha = o; });
  const P = parteCarroca(T, malha.geometry), caixa = new T.Box3().setFromObject(c.scene), k = COMP / (caixa.max.x - caixa.min.x), meio = (caixa.min.x + caixa.max.x) / 2, y0 = caixa.min.y;
  const cj = new T.Box3().setFromObject(j.scene), tj = cj.getSize(new T.Vector3()), mj = cj.getCenter(new T.Vector3());
  const ca = new T.Box3().setFromObject(a.scene), ta = ca.getSize(new T.Vector3()), ma = ca.getCenter(new T.Vector3());
  const pinta = o => o.traverse(m => { if (m.isMesh) { m.castShadow = sombra; m.receiveShadow = true; } });
  return function monta(cavalos = 1) {
    const raiz = new T.Group(), corpo = new T.Group(); raiz.name = 'carroca-de-prisioneiros'; raiz.add(corpo);
    const madeira = new T.Group(); madeira.rotation.y = Math.PI / 2; madeira.scale.setScalar(k); madeira.position.set(0, -y0 * k, meio * k); corpo.add(madeira); // a frente do modelo (-x) vira +z
    madeira.add(new T.Mesh(P.chassi, malha.material)); const rodas = P.rodas.map(r => { const m = new T.Mesh(r.geo, malha.material); m.position.set(r.x, r.y, r.z); madeira.add(m); return { m, r: r.r * k }; });
    const jaula = j.scene.clone(true), gj = new T.Group(); jaula.position.set(-mj.x, -cj.min.y, -mj.z); gj.add(jaula); gj.scale.set(1.62 / tj.x, 1.95 / tj.y, 2.7 / tj.z); gj.position.set(0, PISO - .02, -.42); corpo.add(gj);
    pinta(corpo);
    const parelha = []; for (let n = 0; n < cavalos; n++) { const x = cavalos > 1 ? (n ? .62 : -.62) : 0, cav = criaCavalo(T, h, clona, { sombra }); cav.aparece(1); cav.raiz.position.set(x, 0, 3.75); raiz.add(cav.raiz);
      const ar = a.scene.clone(true), g = new T.Group(), ka = 2.75 / Math.max(.01, ta.z), kz = 3.5 / Math.max(.01, ta.z); ar.scale.set(ka * .95, ka * 1.12, kz); ar.position.set(-ma.x * ka * .95, -ca.min.y * ka * 1.12 + .6, -ma.z * kz); g.position.set(x, 0, 3.42); g.add(ar); pinta(g); raiz.add(g); parelha.push({ cav, ar: g }); }
    let bal = 0;
    return { raiz, corpo, jaula: gj, parelha,
      /** Quem está preso fica de pé no assoalho, dentro da grade. */
      lugar: n => ({ x: n % 2 ? .34 : -.34, y: PISO + .05, z: -.05 - Math.floor(n / 2) * .8 - (n % 2) * .35 }),
      banco: { x: 0, y: 1.3, z: 1.42 },
      quadro(dt, vel, inclina = 0, tremor = 0) { const f = Math.min(1, vel / 8); bal += dt * (3 + vel * 1.3); for (const r of rodas) r.m.rotation.z += vel * dt / r.r; corpo.position.y = Math.abs(Math.sin(bal * 1.7)) * .035 * f; corpo.rotation.set(-inclina, 0, Math.sin(bal) * (.012 + tremor * .05) * f);
        for (const p of parelha) { if (p.solta) continue; p.cav.quadro({ dt, vel, inclinacao: inclina, curva: Math.sin(bal * .4) * tremor * .4 }); p.ar.position.y = corpo.position.y * .6; } },
      clareia(v) { for (const p of parelha) p.cav.clareia(v); },
      solta() { for (const p of parelha) p.cav.solta(); raiz.removeFromParent(); } };
  };
}

function rolo(T) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let i = 0; i < 46; i++) { const a = i * 2.4, d = Math.sqrt(i / 46) * 40, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, r = 14 + (i * 7 % 11), l = 150 + (i * 37 % 90) - d; const q = g.createRadialGradient(x, y - 3, 0, x, y, r); q.addColorStop(0, `rgba(${l | 0},${l | 0},${l | 0},.5)`); q.addColorStop(1, `rgba(${l * .7 | 0},${l * .7 | 0},${l * .7 | 0},0)`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }

/** A nuvem de cinza e fogo que desce do vulcão: paredão de rolos escuros, brasa por baixo e faíscas na frente. */
export function criaNuvem(T, { leve = false } = {}) {
  const raiz = new T.Group(); raiz.name = 'nuvem-do-vulcao'; raiz.visible = false; const tex = rolo(T), rolos = [], N = leve ? 34 : 64;
  for (let i = 0; i < N; i++) { const fogo = i % 4 === 0, m = new T.SpriteMaterial({ map: tex, color: fogo ? 0xff5a14 : [0xb08a74, 0xd0a68c, 0x86685a][i % 3], transparent: true, opacity: fogo ? .5 : .92, depthWrite: false, fog: false, ...(fogo ? { blending: T.AdditiveBlending, toneMapped: false } : {}) }), s = new T.Sprite(m), f = i / N, x = ((i * 13) % N / N - .5) * 92, alto = fogo ? 1.5 + (i % 3) * 1.4 : 3 + (i * 7 % 10) / 10 * 26;
    s.userData = { x, y: alto, z: -(alto * .55) - (i % 5) * 1.6 + (fogo ? 2.4 : 0) + Math.cos(x * .06) * 5 - 5, t: f * 9, e: fogo ? 15 + i % 6 : 17 + (i * 5 % 9), fogo, op: m.opacity }; s.renderOrder = fogo ? 3 : 2; raiz.add(s); rolos.push(s); }
  let forca = 0, vez = 0;
  return { raiz, get forca() { return forca; },
    /** chao(x, z): altura do terreno; cada rolo desce colado na encosta */
    quadro(dt, t, p, alvo = 1, chao = null) { forca += Math.max(-dt * .5, Math.min(dt * 1.4, alvo - forca)); raiz.visible = forca > .01; if (!raiz.visible) return; if (p) { raiz.position.set(p.x, p.y, p.z); raiz.rotation.y = p.yaw; if (chao) { vez = (vez + 1) % 4; const c = Math.cos(p.yaw), q = Math.sin(p.yaw); rolos.forEach((s, i) => { const u = s.userData; if (u.piso !== undefined && i % 4 !== vez) return; const h = chao(p.x + c * u.x + q * u.z, p.z - q * u.x + c * u.z) - p.y; u.piso = u.piso === undefined ? h : u.piso + (h - u.piso) * .35; }); } }
      for (const s of rolos) { const u = s.userData, v = t * (u.fogo ? 1.7 : .8) + u.t; s.position.set(u.x + Math.sin(v) * 1.6, u.y + (u.piso || 0) + Math.sin(v * .7) * 1.3, u.z + Math.cos(v) * 1.8); s.scale.setScalar(u.e * (1 + Math.sin(v * .9) * .1)); s.material.rotation = u.t + t * (u.fogo ? .5 : .22) * (u.x > 0 ? 1 : -1); s.material.opacity = u.op * forca * (u.fogo ? .7 + .3 * Math.sin(v * 5) : 1); } },
    some() { forca = 0; raiz.visible = false; } };
}

/** Pedras em brasa que caem na frente do herói: aviso no chão, rastro e estouro. */
/** A coluna da erupção: sobe da cratera e abre em cima, com brasa na base e raios de lava nos primeiros segundos. */
export function criaColuna(T, { leve = false } = {}) {
  const raiz = new T.Group(); raiz.name = 'coluna-do-vulcao'; const tex = rolo(T), R = [], N = leve ? 26 : 46; let idade = 0;
  for (let i = 0; i < N; i++) { const fogo = i % 3 === 0, m = new T.SpriteMaterial({ map: tex, color: fogo ? 0xff6a1c : [0x5a4840, 0x6e5a50, 0x463833][i % 3], transparent: true, opacity: 0, depthWrite: false, fog: false, ...(fogo ? { blending: T.AdditiveBlending, toneMapped: false } : {}) }), s = new T.Sprite(m); s.userData = { f: i / N, a: i * 2.4, fogo }; s.renderOrder = fogo ? 2 : 1; raiz.add(s); R.push(s); }
  return { raiz, quadro(dt) { idade += dt; const topo = Math.min(1, .25 + idade / 5);
    for (const s of R) { const u = s.userData, k = (u.f + idade * .07) % 1, alto = (u.fogo ? 95 : 200) * topo * k, abre = u.fogo ? 14 + k * 10 : 14 + Math.pow(k, 2.2) * 95; s.position.set(Math.cos(u.a) * abre * .6 + k * k * 26, alto, Math.sin(u.a) * abre * .6); s.scale.setScalar(u.fogo ? 46 + k * 26 : 44 + k * 74); s.material.rotation = u.a + idade * .1; s.material.opacity = (u.fogo ? .85 : .95) * Math.min(1, k * 7) * Math.min(1, (1 - k) * 4); } } };
}
export function criaPedras(T, { max = 12 } = {}) {
  const raiz = new T.Group(); raiz.name = 'pedras-em-brasa'; const macio = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.4, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const luz = (cor, e) => { const s = new T.Sprite(new T.SpriteMaterial({ map: macio, color: cor, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false })); s.scale.setScalar(e); return s; };
  const anelG = new T.RingGeometry(.9, 1, 40).rotateX(-Math.PI / 2), miolG = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
  const P = Array.from({ length: max }, () => { const g = new T.Group(), mk = (geo, o) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); m.position.y = .12; m.renderOrder = 4; g.add(m); return m; }; const anel = mk(anelG, .9), miolo = mk(miolG, .25), bola = luz(0xffb060, 3.4), cauda = [0, 1, 2, 3].map(i => { const s = luz(0xff5a18, 2.8 - i * .5); g.add(s); return s; }), brilho = luz(0xff7a28, 1); g.add(bola, brilho); g.visible = false; raiz.add(g); return { g, anel, miolo, bola, cauda, brilho, t: -1 }; });
  return { raiz, cai(x, y, z, raio, aviso) { const p = P.find(o => o.t < 0); if (!p) return false; Object.assign(p, { t: 0, aviso, raio, bateu: false }); p.g.position.set(x, y, z); p.g.visible = true; return true; },
    /** devolve as que acabaram de bater */
    quadro(dt) { const out = []; for (const p of P) { if (p.t < 0) continue; p.t += dt; const k = Math.min(1, p.t / p.aviso), r = p.raio;
      p.anel.scale.setScalar(r); p.miolo.scale.setScalar(r * k); const q = (p.t - p.aviso) / .7, vivo = q < 0; p.bola.visible = vivo; const alt = 34 * (1 - k * k); p.bola.position.set((1 - k) * -9, alt + .6, (1 - k) * 4);
      p.cauda.forEach((s, i) => { s.visible = vivo; const u = Math.max(0, k - (i + 1) * .035); s.position.set((1 - u) * -9, 34 * (1 - u * u) + .6, (1 - u) * 4); s.material.opacity = .8 - i * .17; });
      p.brilho.visible = !vivo; if (!vivo) { if (!p.bateu) { p.bateu = true; out.push({ x: p.g.position.x, y: p.g.position.y, z: p.g.position.z, raio: r }); } p.brilho.scale.setScalar(r * (2 + q * 3)); p.brilho.position.y = .8; p.brilho.material.opacity = Math.max(0, 1 - q); }
      p.anel.material.opacity = vivo ? .55 + .4 * Math.sin(p.t * 16) : Math.max(0, .8 - q); p.miolo.material.opacity = vivo ? .16 + .3 * k : Math.max(0, .5 - q * .6); if (q > 1) { p.t = -1; p.g.visible = false; } } return out; },
    limpa() { for (const p of P) { p.t = -1; p.g.visible = false; } } };
}
