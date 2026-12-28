import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const dir=new URL('../.github/workflows/',import.meta.url);
const r=f=>readFileSync(new URL(f,dir),'utf8');
const onBlock=s=>{const m=s.match(/^on:\n([\s\S]*?)^(?=\S)/m);return m?m[1]:'';};

test('toda PR roda a suíte inteira e a fumaça de boot no navegador',()=>{
  const w=r('testes-completos.yml'),on=onBlock(w);
  assert.match(on,/^  pull_request:\n/m);assert.doesNotMatch(on,/paths:/);
  assert.match(w,/^  smoke:/m);assert.match(w,/node tools\/visual-lab\/smoke-boot\.cjs/);
  assert.match(w,/needs: \[suite, smoke\]/);
  const s=readFileSync(new URL('../tools/visual-lab/smoke-boot.cjs',import.meta.url),'utf8');
  assert.match(s,/pageerror/);assert.match(s,/status\(\)>=400/);assert.match(s,/riteState\(\)\.ready/);
});

test('QA pesado de navegador não roda em toda PR só porque o arquivo principal mudou',()=>{
  for(const f of readdirSync(dir).filter(f=>f.endsWith('.yml'))){
    const w=r(f);if(!/playwright|chromium/.test(w))continue;
    const on=onBlock(w),pr=on.match(/^  pull_request:\n((?:    .*\n|\s*\n)*)/m);
    if(!pr||f==='testes-completos.yml')continue;
    assert.match(pr[1],/paths:/,f+': QA pesado precisa de filtro de caminho');
    assert.doesNotMatch(pr[1],/['"](mundo-3d-prototype\.(js|html)|\*\.js|\*\.html)['"]/,f);
  }
});

test('QA diário dispara os pesados na main e junta falhas numa issue',()=>{
  const w=r('qa-diario.yml');
  assert.match(w,/cron: '47 8 \* \* \*'/);assert.match(w,/createWorkflowDispatch/);assert.match(w,/\[qa diário\] falhas/);
  const lista=[...w.matchAll(/'([a-z0-9-]+\.yml)'/g)].map(m=>m[1]);
  assert.ok(lista.length>=10);
  for(const f of lista){
    const on=onBlock(r(f));
    assert.match(on,/workflow_dispatch:/,f+' precisa aceitar disparo manual');
    assert.doesNotMatch(r(f),/required: true/,f+' não pode exigir entrada no disparo diário');
  }
});

// Pedido do criador, 27/12/2026: os robôs que só gravavam fotos e vídeos do jogo saíram do GitHub.
test('nenhuma automação do GitHub grava fotos ou vídeos do jogo',()=>{
  for(const f of readdirSync(dir).filter(f=>f.endsWith('.yml'))){
    const w=r(f);
    for(const [,alvo] of w.matchAll(/node (?:\S*\/)?(tools\/[\w/.-]+\.cjs)/g)){
      if(/\.test\.cjs$/.test(alvo))continue;
      const s=readFileSync(new URL('../'+alvo,import.meta.url),'utf8');
      assert.doesNotMatch(s,/recordVideo|screenshot\(\{\s*path/,f+' -> '+alvo);
    }
  }
});
