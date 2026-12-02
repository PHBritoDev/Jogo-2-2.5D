// Mod 387 — proteção contra cópia: licença proprietária e trava de domínio nas duas entradas do jogo.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const guard = html => { const m = html.match(/<script>\/\* MOD 387[\s\S]*?<\/script>/); assert.ok(m, 'trava presente'); return m[0]; };
const ok = (src, host, protocol = 'https:') => { const re = /\/\^\(phbritodev[^/]*\/i/.exec(src)[0]; const rx = eval(re); return protocol === 'file:' || rx.test(host); };
test('trava de domínio antes de qualquer módulo, nas duas entradas', () => {
  for (const f of ['index.html', 'mundo-3d-prototype.html']) {
    const h = rd(f), g = guard(h); assert.ok(h.indexOf(g) < h.indexOf('<script', h.indexOf(g) + g.length) || !/<script/.test(h.slice(h.indexOf(g) + g.length, h.indexOf('<script type="module"'))), f);
    assert.ok(h.indexOf(g) < h.indexOf('<style') || h.indexOf('<style') < 0 || h.indexOf(g) < h.search(/<script[^>]*type="module"/), f + ': antes dos módulos');
    assert.match(g, /window\.stop\(\)/);
    for (const host of ['phbritodev.github.io', 'localhost', '127.0.0.1', 'jogo.local', 'lab.local']) assert.ok(ok(g, host), host + ' liberado');
    for (const host of ['copia-do-jogo.com', 'phbritodev.github.io.evil.com', 'evil.github.io', 'meujogo.netlify.app']) assert.ok(!ok(g, host), host + ' bloqueado');
  }
});
test('licença proprietária (todos os direitos reservados)', () => {
  const l = rd('LICENSE'); assert.match(l, /Todos os direitos reservados/); assert.match(l, /All rights reserved/); assert.match(rd('README.md'), /\[LICENSE\]\(LICENSE\)/);
});
