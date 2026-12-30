/**
 * Mod 499 — Ato II: o que se vê da perseguição e da fuga. As carroças de prisioneiros usam só modelos do criador
 * (Carroça.glb sem a cabine, JaulaRitualAto1.glb no lugar dela, Cavalo.glb puxando); nenhuma peça é desenhada por código.
 * A nuvem do vulcão e as pedras em brasa são efeitos (sprites e partículas), sem luz nova na cena.
 * Regras e lugares: comboio2.js.
 */
import { ROLO_F } from './erupcao3d.js';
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
export function criaPedras(T, { max = 12, altura = null, leve = false } = {}) {
  const raiz = new T.Group(); raiz.name = 'pedras-em-brasa'; const Q = leve ? 12 : 20, TOTAL = max * Q, pos = new Float32Array(TOTAL * 4), est = new Float32Array(TOTAL * 4);
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const aP = new T.InstancedBufferAttribute(pos, 4), aQ = new T.InstancedBufferAttribute(est, 4); aP.usage = aQ.usage = T.DynamicDrawUsage; g.setAttribute('aP', aP); g.setAttribute('aQ', aQ); g.instanceCount = TOTAL;
  const u = { uT: { value: 0 }, uRaio: { value: 0 }, uRy: { value: 0 } };
  const rolos = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, fragmentShader: ROLO_F, vertexShader: `attribute vec4 aP,aQ;uniform float uT;varying vec2 vU;varying vec4 vK;varying vec2 vR;varying float vL;void main(){vU=position.xy*2.;vK=vec4(aQ.x,aQ.y,aQ.z,.35);vL=0.;vR=vec2(aQ.z*61.,uT*.6);float a=aQ.w+uT*(aQ.z-.5);mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));vR+=R*vec2(.3);vec4 m=modelViewMatrix*vec4(aP.xyz,1.);m.xy+=position.xy*aP.w;gl_Position=projectionMatrix*m;}` })); rolos.frustumCulled = false; rolos.renderOrder = 5; raiz.add(rolos);
  // Rocha lascada com brasa nas fendas; depois da batida fica no chão esfriando.
  const rg = new T.IcosahedronGeometry(1, 2), rp = rg.attributes.position, cor = []; for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), n = Math.sin(x * 3.1 + 1) * Math.cos(y * 2.7) + Math.sin(z * 4.3 + x * 2), q = .8 + n * .13 + (Math.round(Math.sin(x * 9 + y * 7 + z * 8) * 2) / 2) * .07; rp.setXYZ(i, x * q * 1.15, y * q * .85, z * q); const b = n < -.35 ? 1 : .06; cor.push(b, b * .32, b * .06); } rg.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); rg.computeVertexNormals();
  const anelG = new T.RingGeometry(.88, 1, 48).rotateX(-Math.PI / 2), miolG = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), cima = new T.Vector3(0, 1, 0), nor = new T.Vector3();
  const fendas = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=vColor.rgb;'); }; // só as fendas brilham
  const P = Array.from({ length: max }, (_, i) => { const piso = new T.Group(), mk = (geo, o) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.position.y = .16; m.renderOrder = 4; piso.add(m); return m; }; const anel = mk(anelG, .9), miolo = mk(miolG, .25), rocha = new T.Mesh(rg, new T.MeshStandardMaterial({ color: 0x3a2c28, roughness: .95, vertexColors: true, flatShading: true, emissive: 0xffa060, emissiveIntensity: 1 })); rocha.material.onBeforeCompile = fendas; piso.visible = rocha.visible = false; raiz.add(piso, rocha); return { i, piso, anel, miolo, rocha, x: 0, y: 0, z: 0, t: -1 }; });
  const apaga = p => { p.t = -1; p.piso.visible = p.rocha.visible = false; for (let j = 0; j < Q; j++) est[(p.i * Q + j) * 4 + 1] = 0; };
  return { raiz, cai(x, y, z, raio, aviso) { const p = P.find(o => o.t < 0); if (!p) return false; Object.assign(p, { t: 0, aviso, raio, bateu: false, x, y, z }); p.piso.position.set(x, y, z);
      if (altura) { nor.set(altura(x - 1.5, z) - altura(x + 1.5, z), 3, altura(x, z - 1.5) - altura(x, z + 1.5)).normalize(); p.piso.quaternion.setFromUnitVectors(cima, nor); } p.piso.visible = p.rocha.visible = true; return true; },
    /** devolve as que acabaram de bater */
    quadro(dt) { u.uT.value += dt; const out = []; for (const p of P) { if (p.t < 0) continue; p.t += dt; const k = Math.min(1, p.t / p.aviso), r = p.raio, s = p.t - p.aviso, vivo = s < 0, lugar = v => [p.x - (1 - v) * 13, p.y + 40 * (1 - v * v) + .5, p.z + (1 - v) * 6];
      p.anel.scale.setScalar(r); p.miolo.scale.setScalar(r * k); p.anel.material.opacity = vivo ? .5 + .4 * Math.sin(p.t * 16) : Math.max(0, .8 - s * 3); p.miolo.material.opacity = vivo ? .14 + .3 * k : Math.max(0, .75 - s * .55);
      const [x, y, z] = lugar(k); p.rocha.position.set(x, y - (vivo ? 0 : .35 + Math.max(0, s - 1.6) * 1.4), z); if (vivo) p.rocha.rotation.set(p.t * 5, p.t * 3.4, 0); p.rocha.scale.setScalar(r * .26); p.rocha.material.emissiveIntensity = vivo ? 1.5 : Math.max(.05, 1.2 - s * .6);
      if (!vivo && !p.bateu) { p.bateu = true; out.push({ x: p.x, y: p.y, z: p.z, raio: r }); }
      for (let j = 0; j < Q; j++) { const o = (p.i * Q + j) * 4, sem = (j * .618 + p.i * .37) % 1, a = j * 2.4; let c, e, q, al;
        if (vivo) { const f = j / Q, v = k - f * .3; c = lugar(Math.max(0, v)); c[1] += f * 1.2; e = r * (1.05 - f * .5) * (.85 + sem * .3); q = 1.15 * (1 - f) ** 1.3; al = v > 0 ? (1 - f) * .95 : 0; }
        else { const m = 1 - Math.exp(-s * 5), alto = j % 3 === 0; c = [p.x + Math.cos(a) * m * r * (alto ? .25 : .85), p.y + .3 + m * r * (alto ? .8 + sem * .7 : .2 + sem * .3) + s * .9, p.z + Math.sin(a) * m * r * (alto ? .25 : .85)]; e = r * (.5 + m * .62) * (.8 + sem * .45); q = Math.exp(-s * 3.6) * 1.35; al = Math.max(0, Math.min(1, (1.15 - s) * 1.25)); }
        pos[o] = c[0]; pos[o + 1] = c[1]; pos[o + 2] = c[2]; pos[o + 3] = e; est[o] = q; est[o + 1] = al; est[o + 2] = sem; est[o + 3] = a; }
      if (s > 2.4) apaga(p); } aP.needsUpdate = aQ.needsUpdate = true; return out; },
    limpa() { for (const p of P) apaga(p); aQ.needsUpdate = true; } };
}
