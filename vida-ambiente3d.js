/**
 * Mod 454 (E1) — vida miúda do mapa: pássaros ciscando no chão que levantam voo quando o herói chega perto, borboletas,
 * gafanhotos que saltam do capim e lagartos nas pedras quentes. Cada região tem os seus bichos e uma quantidade pequena;
 * nada aparece dentro das dimensões, na água nem em cima da estrada. Quatro chamadas de desenho no total.
 */
const TAU = Math.PI * 2;
/** O que vive em cada região do mapa (cores em hexadecimal). `null` = o bicho não existe ali. */
export const VIDA = Object.freeze({
  eldoria: { ave: [0xa8845e, 0xb8906a, 0x7d90ac], borboleta: [0xf2b23c, 0xe8e4d8, 0x5aa0e0], salto: 0x6f9a34 },
  vale: { ave: [0xa8845e, 0xc49a62], borboleta: [0xf0d060, 0xe07a3a], salto: 0x93963c },
  primavera: { ave: [0x8fae84, 0xd08f96], borboleta: [0xf4a8c4, 0xfff0f4, 0xb78ae0], salto: 0x7ea048 },
  inverno: { ave: [0xe8edf2, 0xc9d2dc] },
  cartas: { ave: [0x23222a, 0x2e2c36], borboleta: [0xd8d2c0, 0xc08a4a], salto: 0x8a8a44 },
  via: { ave: [0xa8845e, 0x5c5664], lagarto: 0x8a6f4a },
  rio: { ave: [0x23222a, 0x3a3230], lagarto: 0x9a7a4c },
  deserto: { ave: [0x2a2428], lagarto: 0xb08a54 }
});
export const LIMITES = Object.freeze({ bandos: 2, porBando: 6, borboletas: 9, saltos: 7, lagartos: 5, nasce: [17, 30], some: 46, susto: 6.5 });

function junta(THREE, partes) { const pos = [], nor = [], cor = [], asa = []; for (const [g0, c, w] of partes) { const g = g0.index ? g0.toNonIndexed() : g0; if (!g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, k = new THREE.Color(c); for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); cor.push(k.r, k.g, k.b); asa.push(w ? w(p.getX(i), p.getZ(i)) : 0); } } const o = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', pos, 3], ['normal', nor, 3], ['color', cor, 3], ['aAsa', asa, 1]]) o.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); return o; }
const folha = (THREE, P) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
function geoAve(THREE) {
  const e = (r, sx, sy, sz, x, y, z) => new THREE.SphereGeometry(r, 9, 7).scale(sx, sy, sz).translate(x, y, z), asa = s => folha(THREE, [s * .05, .15, .1, s * .22, .16, .06, s * .05, .15, -.09, s * .22, .16, .06, s * .24, .155, -.08, s * .05, .15, -.09, s * .22, .16, .06, s * .42, .15, -.05, s * .24, .155, -.08]);
  return junta(THREE, [[e(.1, .78, .8, 1.35, 0, .13, 0), 0xffffff], [e(.07, .8, .7, 1.1, 0, .105, .03), 0xffffff], [e(.06, 1, 1, 1.05, 0, .22, .115), 0xe8e8e8], [new THREE.ConeGeometry(.017, .055, 5).rotateX(Math.PI / 2).translate(0, .215, .195), 0x5a4a30], [folha(THREE, [-.035, .135, -.1, .035, .135, -.1, .05, .12, -.27, -.035, .135, -.1, .05, .12, -.27, -.05, .12, -.27]), 0xc0c0c0], [asa(1), 0xb8b8b8, x => Math.abs(x) / .42], [asa(-1), 0xb8b8b8, x => -Math.abs(x) / .42], [new THREE.CylinderGeometry(.006, .006, .07, 4).translate(.03, .035, .01), 0x5a4a30], [new THREE.CylinderGeometry(.006, .006, .07, 4).translate(-.03, .035, .01), 0x5a4a30]]);
}
function geoBorboleta(THREE) { const asa = s => folha(THREE, [0, 0, .045, s * .075, 0, .085, s * .09, 0, .03, 0, 0, .045, s * .09, 0, .03, 0, 0, -.005, 0, 0, .005, s * .065, 0, -.012, s * .045, 0, -.065, 0, 0, .005, s * .045, 0, -.065, 0, 0, -.03]); return junta(THREE, [[asa(1), 0xffffff, x => Math.abs(x) / .09], [asa(-1), 0xffffff, x => -Math.abs(x) / .09], [new THREE.CylinderGeometry(.005, .004, .09, 5).rotateX(Math.PI / 2), 0x1a1612]]); }
function geoSalto(THREE) { const perna = s => new THREE.BoxGeometry(.007, .062, .01).rotateX(.75).translate(s * .02, .042, -.032); return junta(THREE, [[new THREE.SphereGeometry(.02, 7, 5).scale(.75, .8, 2.4).translate(0, .028, 0), 0xffffff], [new THREE.SphereGeometry(.016, 6, 5).translate(0, .034, .048), 0xd8d8d8], [perna(1), 0xb8b8b8], [perna(-1), 0xb8b8b8]]); }
function geoLagarto(THREE) { const g = new THREE.CylinderGeometry(.001, .034, .3, 7, 6).rotateX(-Math.PI / 2).translate(0, .028, -.12), pe = (x, z) => new THREE.BoxGeometry(.05, .012, .014).rotateZ(x > 0 ? -.4 : .4).translate(x, .014, z); return junta(THREE, [[g, 0xffffff], [new THREE.SphereGeometry(.036, 8, 6).scale(1, .72, 2).translate(0, .03, .06), 0xe6e6e6], [new THREE.SphereGeometry(.026, 8, 6).scale(1, .75, 1.5).translate(0, .036, .15), 0xd0d0d0], [pe(.045, .1), 0xbcbcbc], [pe(-.045, .1), 0xbcbcbc], [pe(.045, 0), 0xbcbcbc], [pe(-.045, 0), 0xbcbcbc]]); }

/** aVida por cópia: x = quanto a asa está aberta/batendo (ou a pressa do lagarto), y = fase. */
function bicho(THREE, geo, max, deforma, uT, nome) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = 'attribute float aAsa;attribute vec2 aVida;uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + deforma); };
  m.customProgramCacheKey = () => 'vida454|' + nome;
  const o = new THREE.InstancedMesh(geo, m, max), v = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2); geo.setAttribute('aVida', v);
  o.setColorAt(0, new THREE.Color(1, 1, 1)); o.name = 'vida-' + nome; o.count = 0; o.frustumCulled = false; o.castShadow = nome === 'ave'; o.userData.vida = v; return o;
}

/** opcoes: { chao(x,z), livre(x,z), regiao(x,z) → id, aleatorio(), aoVoar(distância) } */
export function createVida(THREE, { chao, livre, regiao, aleatorio = Math.random, aoVoar = () => {}, leve = false } = {}) {
  const L = LIMITES, r = aleatorio, uT = { value: 0 }, grupo = new THREE.Group(); grupo.name = 'vida-ambiente-mod454';
  const M = {
    ave: bicho(THREE, geoAve(THREE), L.bandos * L.porBando, 'float w=abs(aAsa);float ab=aVida.x;float bt=sin(uT*(17.+aVida.y*3.)+aVida.y*6.28)*ab;transformed.x*=mix(1.,mix(.34,1.,ab),step(.001,w));transformed.z-=w*(1.-ab)*.16;transformed.y+=w*bt*.26-w*(1.-ab)*.05;', uT, 'ave'),
    borboleta: bicho(THREE, geoBorboleta(THREE), L.borboletas, 'float an=(.25+abs(sin(uT*(9.+aVida.y*4.)+aVida.y*9.))*1.15)*step(.001,abs(aAsa));transformed.y+=abs(transformed.x)*sin(an);transformed.x*=cos(an);', uT, 'borboleta'),
    salto: bicho(THREE, geoSalto(THREE), L.saltos, '', uT, 'salto'),
    lagarto: bicho(THREE, geoLagarto(THREE), L.lagartos, 'transformed.x+=sin(transformed.z*19.-uT*21.)*.022*aVida.x*smoothstep(.16,-.2,transformed.z);', uT, 'lagarto')
  };
  for (const k in M) grupo.add(M[k]);
  const bandos = [], soltos = { borboleta: [], salto: [], lagarto: [] }, o = new THREE.Object3D(), cor = new THREE.Color(); let proximo = 1, alvo = null;
  function lugar(px, pz, min, max) { for (let i = 0; i < 6; i++) { const a = r() * TAU, d = min + r() * (max - min), x = px + Math.cos(a) * d, z = pz + Math.sin(a) * d; if (livre(x, z) && Math.abs(chao(x + .6, z) - chao(x - .6, z)) < .7) return { x, z }; } return null; }
  const escolhe = L => L[Math.floor(r() * L.length)];
  function nasceBando(px, pz, dia) { const q = lugar(px, pz, ...L.nasce); if (!q) return null; const v = VIDA[regiao(q.x, q.z)]; if (!v || !v.ave || dia < .35) return null; const b = { x: q.x, z: q.z, voo: 0, aves: [] }, n = leve ? 3 : 3 + Math.floor(r() * (L.porBando - 2)); for (let i = 0; i < n; i++) { const a = r() * TAU, d = .5 + r() * 1.9, x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d; if (!livre(x, z)) continue; b.aves.push({ x, z, y: chao(x, z), yaw: r() * TAU, fase: r(), cor: escolhe(v.ave), t: r() * 3, vx: 0, vy: 0, vz: 0, atraso: r() * .45, s: .9 + r() * .35, pulo: 0 }); } if (!b.aves.length) return null; bandos.push(b); return b; }
  function nasceSolto(tipo, px, pz, perto) { const q = lugar(px, pz, perto ? 5 : 9, tipo === 'salto' ? 13 : 24); if (!q) return; const v = VIDA[regiao(q.x, q.z)]; if (!v || !v[tipo]) return; soltos[tipo].push({ x: q.x, z: q.z, ax: q.x, az: q.z, y: chao(q.x, q.z), yaw: r() * TAU, fase: r(), cor: Array.isArray(v[tipo]) ? escolhe(v[tipo]) : v[tipo], t: 0, vida: 0, pressa: 0, salto: 0, s: .85 + r() * .4 }); }
  function assusta(b, px, pz) { b.voo = .001; aoVoar(Math.hypot(b.x - px, b.z - pz)); for (const p of b.aves) { const a = Math.atan2(p.z - pz, p.x - px) + (r() - .5) * .9, v = 4.2 + r() * 2.4; p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v; p.vy = 2.9 + r() * 1.3; } }
  function update(dt, t, p, { dia = 1, oculto = false, barulho = false } = {}) {
    grupo.visible = !oculto; if (oculto) { bandos.length = 0; for (const k in soltos) soltos[k].length = 0; return; }
    uT.value = t; dt = Math.min(dt, .1);
    if (t > proximo) { proximo = t + .7; if (bandos.length < L.bandos && r() < .4) nasceBando(p.x, p.z, dia); const q = leve ? .5 : 1; if (dia > .4) { if (soltos.borboleta.length < L.borboletas * q) nasceSolto('borboleta', p.x, p.z); if (soltos.lagarto.length < L.lagartos * q) nasceSolto('lagarto', p.x, p.z); } if (soltos.salto.length < L.saltos * q) nasceSolto('salto', p.x, p.z); }
    let n = 0; const poe = (m, i, x, y, z, yaw, pitch, s, c, abre, fase) => { o.position.set(x, y, z); o.rotation.set(pitch, yaw, 0, 'YXZ'); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, cor.setHex(c)); m.userData.vida.setXY(i, abre, fase); };
    for (let k = bandos.length - 1; k >= 0; k--) { const b = bandos[k], d = Math.hypot(b.x - p.x, b.z - p.z);
      if (!b.voo && (d < L.susto || (barulho && d < 14))) assusta(b, p.x, p.z); if (b.voo) b.voo += dt; if (d > L.some || b.voo > 7.5) { bandos.splice(k, 1); continue; }
      for (const a of b.aves) { a.t -= dt; let abre = 0, pitch = 0; if (b.voo > a.atraso) { a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; a.vy = Math.max(.9, a.vy - dt * .55); abre = 1; pitch = -.45 * Math.min(1, a.vy / 3); a.yaw = Math.atan2(a.vx, a.vz); } else { if (a.t < 0) { a.t = .5 + r() * 2.6; if (r() < .45) { a.pulo = .26; a.yaw += (r() - .5) * 2.2; } } if (a.pulo > 0) { const nx = a.x + Math.sin(a.yaw) * dt * .9, nz = a.z + Math.cos(a.yaw) * dt * .9; if (livre(nx, nz)) { a.x = nx; a.z = nz; } a.pulo -= dt; a.y = chao(a.x, a.z) + Math.sin(Math.max(0, a.pulo) / .26 * Math.PI) * .07; } else { a.y = chao(a.x, a.z); pitch = Math.max(0, Math.sin(t * 6 + a.fase * 9)) ** 3 * (a.t > .9 ? .75 : 0); } }
        a.nasce = Math.min(1, (a.nasce || 0) + dt * 2); if (n < M.ave.instanceMatrix.count) poe(M.ave, n++, a.x, a.y, a.z, a.yaw, pitch, a.s * a.nasce * (b.voo > 6 ? Math.max(.01, (7.5 - b.voo) / 1.5) : 1), a.cor, abre, a.fase); } }
    fecha(M.ave, n);
    for (const tipo in soltos) { const S = soltos[tipo]; n = 0;
      for (let k = S.length - 1; k >= 0; k--) { const a = S[k], d = Math.hypot(a.x - p.x, a.z - p.z); a.vida += dt; if (d > 32 || (tipo === 'borboleta' && dia < .3)) { S.splice(k, 1); continue; } let y = a.y, pitch = 0, abre = 0; const s = a.s * Math.min(1, a.vida * 2);
        if (tipo === 'borboleta') { const w = a.vida * .55 + a.fase * 20, nx = a.ax + Math.sin(w) * 2.1 + Math.sin(w * 2.7) * .7, nz = a.az + Math.cos(w * .83) * 2.1 + Math.cos(w * 3.1) * .6; a.yaw = Math.atan2(nx - a.x, nz - a.z); a.x = nx; a.z = nz; y = chao(nx, nz) + .7 + Math.sin(w * 1.9) * .35 + Math.sin(t * 7 + a.fase * 9) * .05; abre = 1; }
        else if (tipo === 'salto') { if (a.salto <= 0 && (d < 2.6 || r() < dt * .12)) { a.salto = .62; a.yaw = d < 2.6 ? Math.atan2(a.x - p.x, a.z - p.z) + (r() - .5) : r() * TAU; } if (a.salto > 0) { const nx = a.x + Math.sin(a.yaw) * dt * 2.7, nz = a.z + Math.cos(a.yaw) * dt * 2.7; if (livre(nx, nz)) { a.x = nx; a.z = nz; } a.salto -= dt; a.y = chao(a.x, a.z); const f = Math.max(0, a.salto) / .62; y = a.y + Math.sin(f * Math.PI) * .6; pitch = (.5 - f) * 1.3; } }
        else { if (a.pressa <= 0 && (d < 4.5 || r() < dt * .16)) { a.pressa = d < 4.5 ? .9 + r() * .5 : .35; a.yaw = d < 4.5 ? Math.atan2(a.x - p.x, a.z - p.z) + (r() - .5) * .8 : a.yaw + (r() - .5) * 1.6; } if (a.pressa > 0) { a.pressa -= dt; const nx = a.x + Math.sin(a.yaw) * dt * 3, nz = a.z + Math.cos(a.yaw) * dt * 3; if (livre(nx, nz)) { a.x = nx; a.z = nz; } else a.yaw += 1.2; abre = 1; a.y = chao(a.x, a.z); } y = a.y; }
        if (n < M[tipo].instanceMatrix.count) poe(M[tipo], n++, a.x, y, a.z, a.yaw, pitch, s * (tipo === 'lagarto' ? 1.25 : tipo === 'salto' ? 1.3 : 1.2), a.cor, abre, a.fase); }
      fecha(M[tipo], n); }
  }
  function fecha(m, n) { m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.userData.vida.needsUpdate = true; } }
  return { grupo, update, bandos, soltos, malhas: M, nasceBando, nasceSolto };
}
