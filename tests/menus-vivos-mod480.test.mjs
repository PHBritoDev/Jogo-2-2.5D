import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { FOTO_PODER, fotoDoPoder, fotoDaEspada, COR_ITEM, ARTE_ATO, CLIMA } from '../menus-vivos3d.js';
import { cartas, ABAS } from '../inventario3d.js';
import { ICON_NAMES, iconSvg } from '../shop-icons3d.js';
import { SKILLS } from '../skills3d.js';
import { SWORDS } from '../progression3d.js';
const ler = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), tem = f => existsSync(new URL('../' + f, import.meta.url));

test('todo poder e toda espada têm foto do jogo, cor e ícone sem desenho em código', () => {
  for (const id of Object.keys(SKILLS).filter(i => !SKILLS[i].disabled)) assert.ok(FOTO_PODER[id], id);
  for (const id of Object.keys(FOTO_PODER)) { assert.ok(tem(fotoDoPoder(id)), id); assert.ok(COR_ITEM[id], id); assert.ok(ICON_NAMES.includes(id)); assert.match(iconSvg(id), /<image href="\.\/assets\/ui\/poderes\//); }
  for (const id of Object.keys(SWORDS)) { assert.ok(tem(fotoDaEspada(id)), id); assert.ok(COR_ITEM[id], id); }
});
test('cada ato tem lugar, cor e clima que existem', () => {
  for (const [ato, [lugar, chefe, cor, clima]] of Object.entries(ARTE_ATO)) { assert.ok(tem('assets/ui/cenas/' + lugar + '.webp'), ato); if (chefe) assert.ok(tem(chefe + '.webp'), ato); assert.match(cor, /^#[0-9a-f]{6}$/); assert.ok(CLIMA[clima], ato); }
});
const base = { espacos: ['magic', 'magic2', 'magic3'], espadas: [{ id: 'prota', nome: 'A', dano: 25, alcance: 2, equipada: true, texto: '' }, { id: 'aurora', nome: 'B', dano: 30, alcance: 2.25, melhor: true, texto: '' }],
  poderes: [{ id: 'magic', nome: 'M', texto: '', dano: '1', mana: 18, recarga: 1.8, cabe: true }, { id: 'ultimate', nome: 'U', texto: '', dano: '340', mana: 60, recarga: 0, cabe: false }], itens: [], pactos: [{ nome: 'Véraxion', cor: '#2f8fd6', img: './x.webp', tem: false }] };
test('cartas do inventário: ação certa em cada uma', () => {
  assert.equal(ABAS.length, 4); const [a, b] = cartas(base, 'espadas'); assert.equal(a.acao, null); assert.equal(a.selo, 'EM USO'); assert.equal(b.acao.tipo, 'espada'); assert.equal(b.selo, 'MAIS FORTE');
  const [m, u] = cartas(base, 'poderes'); assert.equal(m.espaco, 0); assert.equal(m.selo, 'ESPAÇO 1'); assert.equal(u.espaco, null);
});
test('pacto que o jogador ainda não tem não entrega o nome do Bispo', () => { const [p] = cartas(base, 'itens'); assert.ok(p.sombra); assert.doesNotMatch(p.nome + p.texto, /Véraxion/); });
test('pausa devolve a câmera, e pular a demonstração apaga o poder', () => {
  const w = ler('mundo-3d-prototype.js'); assert.match(w, /if\(!on\)fechaVistaDaPausa\(\)/); assert.match(w, /camera\.position\.copy\(v\.pos\);camera\.quaternion\.copy\(v\.rot\)/);
  const fim = w.slice(w.indexOf('function relicDemoEnd(){'), w.indexOf('function updateRelic(')); assert.match(fim, /r\.active\)r\.cancel\(\)/); assert.match(fim, /finishWhiteHole\(\)/);
});
test('quem pede menos movimento recebe telas paradas', () => { assert.match(ler('menus-vivos.css'), /prefers-reduced-motion:reduce/); assert.match(ler('menus-vivos3d.js'), /!parado\(\)/); });
