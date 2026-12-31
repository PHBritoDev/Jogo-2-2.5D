import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, statSync, existsSync } from 'node:fs';
const le = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('Mod 539: a cena da primeira tela roda fora da página, com volta para dentro dela', () => {
  const fora = le('tela-inicial-fora.js'), tela = le('tela-inicial.js');
  assert.match(fora, /export (async )?function criaCenaFora/); assert.match(fora, /self\.Image \|\|=/, 'sem isto a espada some no worker');
  assert.match(tela, /podeFora\(\)/); assert.match(tela, /equippedSword/);
});
test('Mod 544: na entrada só o herói e a Ganância, parados em guarda, com a arma no punho', () => {
  const c = le('tela-inicial-cena3d.js'), v = le('tools/abertura/chefes-vivos.mjs'), g = le('guarda-chefes3d.js'); assert.doesNotMatch(c, /BISPOS|bispo\d-silhueta/); assert.match(c, /respira\(a, 'ganancia2', foices\)/); assert.match(c, /montaGuarda/);
  assert.doesNotMatch(v, /GESTO|Slash|Combo|Attack/, 'nenhum golpe no ar no vídeo'); for (const q of ['bispo1', 'bispo2', 'bispo3', 'bispo4', 'ganancia2', 'heroi']) assert.match(g, new RegExp(q + ': \\{ palma')); assert.match(g, /respiraDe\(/);
});
test('Mod 539: a tela da Galáxia 1 tem arte própria em duas camadas e cabe no celular', () => {
  for (const n of ['fundo', 'frente']) for (const s of ['', '-m']) { const u = new URL(`../assets/ui/galaxia1/${n}${s}.webp`, import.meta.url); assert.ok(existsSync(u)); assert.ok(statSync(u).size < 400 * 1024); }
  const h = le('mundo-3d-prototype.html'), m = le('mundo-3d-prototype.js'); assert.match(h, /id="start-gate"[\s\S]{0,200}Ganância/); assert.match(m, /montaPortao\(gate\)/); assert.match(m, /portao\.desmonta\(\)/);
});
test('Mod 539: a barra só usa ×N quando todos são iguais', () => {
  const f = le('mundo-3d-prototype.js').match(/function quantosNaBarra\(\)\{.*?\n/)[0], faz = l => new Function('squadAlive', f + 'return quantosNaBarra();')(() => l.map(kind => ({ kind })));
  assert.equal(faz(['e2', 'e2', 'e2']), ' ×3'); assert.equal(faz(['e2', 'common', 'e3']), ' E MAIS 2');
});
