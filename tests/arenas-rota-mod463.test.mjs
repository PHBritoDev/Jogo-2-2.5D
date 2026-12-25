// Mod 463 (B1 + X1): arenas maiores com limite visível, bússola que não aponta através de obstáculo e poucos objetos sem massa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIMENSIONS, arenaSpec, arenaSpots } from '../dimensions3d.js';
import { arenaWalk, veilLine, VEIL } from '../arena-veil3d.js';
import { miraLivre, pontoDaMira, guiaNaRota } from '../rio-vendido3d.js';
import { mushroomLayout } from '../zarkhael-dimension3d.js';
import { HALL } from '../veraxion-hall-dimension3d.js';
import { cartasQuery, cartasCobre, CARTAS_MALHA } from '../estrada-cartas3d.js';
import { TOWN_LANTERNS, townSolids } from '../invernalia-town3d.js';

const area = k => { const s = arenaSpec(k), w = arenaWalk(s.radius, s.limit); let n = 0; for (let x = -100; x <= 100; x++) for (let z = -100; z <= 100; z++) if (w(x, z)) n++; return n; };

test('arenas dos Bispos 3 e 4 e da Ganância têm bem mais chão que o disco antigo de 30 m', () => {
  const antes = Math.PI * 30 * 30;
  for (const [k, vezes] of [['bishop3', 1.9], ['bishop4', 2.3], ['greed', 1.7]]) assert.ok(area(k) > antes * vezes, k + ' ' + (area(k) / antes).toFixed(2));
});

test('nada barra o herói no meio: do centro até o limite o caminho é livre em todas as direções', () => {
  for (const k of ['bishop3', 'bishop4', 'greed']) { const s = arenaSpec(k), w = arenaWalk(s.radius, s.limit), alcance = s.limit ? Math.min(s.limit.x, s.limit.z1, -s.limit.z0) : s.radius;
    for (let a = 0; a < 64; a++) for (let r = 0; r <= alcance - .01; r += .5) assert.ok(w(Math.sin(a / 64 * Math.PI * 2) * r, Math.cos(a / 64 * Math.PI * 2) * r), k);
    const p = arenaSpots(k); for (const q of [p.player, p.boss]) assert.ok(w(q.x - s.x, q.z - s.z)); }
  for (const m of mushroomLayout(DIMENSIONS.bishop3.radius)) assert.ok(Math.hypot(m.x, m.z) - m.w * .27 > 42 || m.z < -47, 'cogumelo dentro da arena');
  assert.ok(DIMENSIONS.bishop4.limit.x < HALL.halfWidth - 1.5 && DIMENSIONS.bishop4.limit.z1 < HALL.start, 'o herói não entra na parede do salão');
});

test('o limite que não tem parede mostra o véu, logo depois de onde o herói para', () => {
  for (const [x, z] of veilLine(42)) assert.ok(Math.abs(Math.hypot(x, z) - 42.6) < 1e-6);
  const L = DIMENSIONS.bishop4.limit, linha = veilLine(34, L);
  assert.ok(linha.every(([, z]) => z < L.z0 && z > L.z0 - 1) && linha[0][0] <= -HALL.halfWidth && linha[1][0] >= HALL.halfWidth, 'fecha o corredor de parede a parede');
  assert.ok(VEIL.near >= 6);
});

test('bússola: mira longe com o caminho livre, encurta na esquina e contorna o que está em cima da estrada', () => {
  const rota = [{ x: 0, z: 0 }, { x: 60, z: 0 }, { x: 60, z: 60 }], bate = (o, a, b) => { for (let i = 0; i <= 60; i++) { const x = a.x + (b.x - a.x) * i / 60, z = a.z + (b.z - a.z) * i / 60; if (Math.hypot(x - o.x, z - o.z) < o.r) return true; } return false; };
  assert.deepEqual(miraLivre(rota, 0, 0, 32, () => true), { adiante: 32, lado: 0 });
  const casa = { x: 50, z: 10, r: 6 }, esquina = miraLivre(rota, 44, 0, 32, (a, b) => !bate(casa, a, b));
  assert.ok(esquina.adiante < 32 && esquina.lado === 0);
  const fonte = { x: 20, z: 0, r: 3.2 }, livre = (a, b) => !bate(fonte, a, b); let p = { x: 0, z: 0 }, passos = 0;
  while (guiaNaRota(rota, p.x, p.z).falta > 2 && passos++ < 2000) { const m = miraLivre(rota, p.x, p.z, 32, livre), g = pontoDaMira(rota, p.x, p.z, m.adiante, m.lado), d = Math.hypot(g.x - p.x, g.z - p.z) || 1, q = { x: p.x + (g.x - p.x) / d * .3, z: p.z + (g.z - p.z) / d * .3 }; assert.ok(Math.hypot(q.x - fonte.x, q.z - fonte.z) >= fonte.r, 'andou para dentro da fonte'); p = q; }
  assert.ok(passos < 2000, 'chegou ao fim seguindo a bússola');
});

test('o jogo usa a mira livre e o andar da arena; poste de luz e ossada têm massa', () => {
  const m = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(m, /miraLivre\(rota,x,z,adiante,caminhoLivre\)/); assert.match(m, /voidSpec\.walk=arenaWalk\(sp\.radius,L\)/);
  assert.match(m, /put\('Ossada',p\.x,p\.z,ya,sc,false\);[\s\S]{0,260}marketObstacles\.push/);
  assert.match(m, /vulcao:ida\.concat\(CITY_ALLEYS\.map\(p\),TRAIL2\.map\(p\)/, 'de Cinzária ao vulcão pelas ruelas, não pela casa');
  const s = townSolids(); for (const l of TOWN_LANTERNS) assert.ok(s.some(c => c.x === l.x && c.z === l.z && c.radius <= .35));
});

test('na descida do castelo para a vila o chão da neve só é recortado onde a malha da Estrada das Cartas existe', () => {
  let antes = 0; for (let x = 220; x <= 350; x += 4) for (let z = -60; z < CARTAS_MALHA.z0; z += 4) { if (cartasQuery(x, z)?.W > .02) antes++; assert.equal(cartasCobre(x, z), false, 'buraco em ' + x + ',' + z); }
  assert.ok(antes > 50, 'era aqui que o peso da estrada passava da malha');
  assert.equal(cartasCobre(290, 20), true);
  const m = readFileSync(new URL('../mundo-3d-prototype.js', import.meta.url), 'utf8');
  assert.match(m, /cut:\(x,z\)=>cartasCobre\(x,z,8\)/); assert.match(m, /if\(cartasCobre\(v\.getX\(i\),v\.getZ\(i\)\)\)inside/);
});

test('Mod 473: longe da estrada a bússola só mostra a direção e não testa colisão', async () => {
  const { miraLivre, LONGE_DA_ROTA } = await import('../rio-vendido3d.js');
  const rota = [{ x: 0, z: 0 }, { x: 100, z: 0 }]; let testes = 0; const livre = () => { testes++; return false; };
  assert.deepEqual(miraLivre(rota, 50, LONGE_DA_ROTA + 900, 32, livre), { adiante: 32, lado: 0 }); assert.equal(testes, 0);
  miraLivre(rota, 50, 5, 32, livre); assert.ok(testes > 0, 'perto da estrada continua desviando de casa e pedra');
});
