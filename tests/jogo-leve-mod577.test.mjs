import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const D = process.env.COMBAT_THREE_DIR, T = await (async () => { try { return await import(D ? D + '/build/three.module.js' : 'three'); } catch { return null; } })(), pula = { skip: !T && 'sem three' };
const { nivelPara } = await import('../longe3d.js'), { criaFolego } = await import('../folego3d.js'), { ordemPerto, telaQuieta, sempre, emBranco } = await import('../leveza3d.js'), { juntaParadas, costura } = await import('../junta3d.js');

test('Mod 576: a lista simples só entra quando o erro cabe em menos de um ponto', () => {
  const L = [[2200, .003], [600, .01]]; assert.equal(nivelPara(L, 2000, 10000), -1); assert.equal(nivelPara(L, 200, 10000), 0); assert.equal(nivelPara(L, 50, 10000), 1);
  assert.equal(nivelPara(L, 300, 10000, 0), 0, 'quem já está na simples fica até 1 ponto'); assert.equal(nivelPara(L, 300, 10000, -1), -1, 'folga para não ficar trocando'); assert.equal(nivelPara(L, 10, 2000), 1, 'lista que não poupa nada é pulada');
});
test('Mod 576: toda lista de longe tem arquivo do tamanho certo', () => {
  const L = JSON.parse(fs.readFileSync('assets/longe/lista.json', 'utf8')), K = Object.keys(L); assert.ok(K.length > 100);
  for (const k of K) { const n = L[k].reduce((s, q) => s + q[0], 0), b = fs.statSync('assets/longe/' + k + '.bin').size; assert.equal(b, n * (parseInt(k) < 65536 ? 2 : 4), k); for (const [, e] of L[k]) assert.ok(e >= 0 && e <= .06, k); }
});
test('Mod 577: Alto e Máximo cedem nitidez quando falta quadro e devolvem quando não ajuda', () => {
  const f = criaFolego(); let t = 0; const roda = (fps, s) => { for (let i = 0; i < fps * s; i++) { t += 1000 / fps; f.quadro(1 / fps, t); } };
  roda(60, 20); assert.equal(f.escala, 1); roda(22, 6); assert.ok(f.escala < 1); const k = f.escala; roda(28, 7); assert.ok(f.escala <= k, 'ajudou: segue');
  const g = criaFolego(); t = 0; const r2 = (fps, s) => { for (let i = 0; i < fps * s; i++) { t += 1000 / fps; g.quadro(1 / fps, t); } }; r2(10, 6); assert.ok(g.escala < 1); r2(10, 8); assert.equal(g.escala, 1, 'não ajudou: a imagem volta'); r2(10, 30); assert.equal(g.escala, 1, 'e fica quieta');
  const h = criaFolego(); t = 0; const r3 = (fps, s) => { for (let i = 0; i < fps * s; i++) { t += 1000 / fps; h.quadro(1 / fps, t); } }; r3(20, 5); r3(60, 40); assert.equal(h.escala, 1, 'sobrou quadro: volta inteira');
});
test('Mod 574: do perto para o longe, chão por último', () => {
  const s = ordemPerto(/^terrain-/), m = (name, z, mat = 1, id = 1) => ({ groupOrder: 0, renderOrder: 0, object: { name }, z, material: { id: mat }, id });
  const L = [m('terrain-a', .1), m('casa', .999), m('heroi', .9), m('poste', .901, 0)].sort(s).map(o => o.object.name); assert.deepEqual(L, ['poste', 'heroi', 'casa', 'terrain-a']);
});
test('Mod 574: texto igual não mexe na página; aviso marcado repete', () => {
  let escritas = 0, atributos = 0; class Node { constructor() { this.nodeType = 1; this.t = null; } get firstChild() { return this.t; } get lastChild() { return this.t; } get textContent() { return this.t?.data ?? ''; } set textContent(v) { escritas++; this.t = v === '' ? null : { nodeType: 3, data: String(v) }; } }
  class Element extends Node { constructor() { super(); this.a = {}; } getAttribute(k) { return this.a[k] ?? null; } setAttribute(k, v) { atributos++; this.a[k] = String(v); } }
  assert.equal(telaQuieta({ Node, Element }), true); const e = new Element(); e.textContent = 'FALAR'; e.textContent = 'FALAR'; e.textContent = 5; e.textContent = 5; assert.equal(escritas, 2); e.setAttribute('aria-label', 'x'); e.setAttribute('aria-label', 'x'); assert.equal(atributos, 1); sempre(e); e.textContent = 5; assert.equal(escritas, 3);
});
test('Mod 574: rastro nunca usado fica fora; no primeiro uso volta', pula, () => {
  const g = new T.BufferGeometry(), p = new T.BufferAttribute(new Float32Array(90), 3).setUsage(T.DynamicDrawUsage); g.setAttribute('position', p); assert.equal(emBranco(g), true); p.setX(4, 2); p.needsUpdate = true; assert.equal(emBranco(g), false);
});
test('Mod 575: peças paradas viram uma malha e voltam assim que uma mexe, some ou muda de cor', pula, () => {
  let t = 0; const cena = new T.Scene(), J = juntaParadas(T, cena, { espera: 100, passo: 50, agora: () => t }), pai = new T.Group(); cena.add(pai);
  const faz = (x, cor) => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: cor })); m.position.x = x; pai.add(m); return m; }, a = faz(0, 0xff0000), b = faz(3, 0x00ff00), c = faz(6, 0x0000ff), espera = () => { for (let i = 0; i < 12; i++) { t += 60; J.quadro(); } };
  espera(); assert.equal(J.estado().pecas, 3); const j = pai.children.find(o => o.userData.junta); assert.equal(j.geometry.index.count, 108); assert.ok(!a.layers.test(new T.Layers()));
  cena.updateMatrixWorld(true); const r = new T.Raycaster(new T.Vector3(3, 5, 0), new T.Vector3(0, -1, 0)); assert.equal(r.intersectObject(pai, true)[0].object, b, 'a câmera ainda esbarra na peça');
  b.position.y = 1; J.quadro(); assert.equal(J.estado().pecas, 0); assert.equal(a.layers.mask, 1); assert.ok(!pai.children.includes(j));
  espera(); assert.equal(J.estado().pecas, 2); a.visible = false; J.quadro(); assert.equal(c.layers.mask, 1); a.visible = true; espera(); assert.ok(J.estado().pecas >= 2); for (const o of [a, b, c]) o.material.color.set(0xffffff); J.quadro(); assert.equal(J.estado().pecas, 0); espera(); assert.equal(J.estado().pecas, 3); pai.remove(c); J.quadro(); assert.equal(J.estado().pecas, 0);
  for (let i = 0; i < 6; i++) { espera(); a.position.x += .1; J.quadro(); } espera(); assert.equal(J.estado().pecas, 0, 'quem vive mexendo deixa de ser juntado');
});
test('Mod 575: peça espelhada não vira do avesso', pula, () => {
  const m = () => new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial()), a = m(), b = m(); b.scale.x = -1; b.position.x = 3; const g = costura(T, [a, b]).geometry, p = g.attributes.position, n = g.attributes.normal, A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), N = new T.Vector3();
  for (let i = 0; i < g.index.count; i += 3) { const q = [0, 1, 2].map(k => g.index.getX(i + k)); A.fromBufferAttribute(p, q[0]); B.fromBufferAttribute(p, q[1]); C.fromBufferAttribute(p, q[2]); N.fromBufferAttribute(n, q[0]); assert.ok(B.sub(A).cross(C.sub(A)).dot(N) > 0); }
});
