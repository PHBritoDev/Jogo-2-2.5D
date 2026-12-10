import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const r=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('suíte inteira roda em toda PR e na main',()=>{
  const w=r('.github/workflows/testes-completos.yml');
  assert.match(w,/pull_request:/);assert.match(w,/branches: \[main\]/);
  assert.match(w,/node --test tests\/\*\.test\.mjs \*\.test\.mjs/);
  assert.match(w,/COMBAT_THREE_DIR/);
});

test('robôs agendados não rodam mais a cada 5/15 minutos',()=>{
  for(const f of ['a1-agente-autonomo-5min.yml','a1-local-llm.yml','eldoria-watchdog.yml']){
    const w=r('.github/workflows/'+f);
    assert.doesNotMatch(w,/cron: '\*\/(5|15) /,f);
  }
});

test('triagem não usa pull_request_target (startup_failure desde 03/12)',()=>{
  assert.doesNotMatch(r('.github/workflows/equipe-5-agentes-triagem.yml'),/^\s+pull_request_target:/m);
  assert.doesNotMatch(r('.github/workflows/equipe-5-agentes-roteador.yml'),/^\s+pull_request_target:/m);
});

test('vigia do mapa percorre MAP_POIS e WAYSTONES e falha quando acha problema',()=>{
  const s=r('tools/visual-lab/eldoria-watchdog.cjs');
  assert.match(s,/MAP_POIS,WAYSTONES/);assert.match(s,/heroi_nasce_dentro_de_colisao/);
  assert.match(s,/process\.exitCode=1/);
  assert.doesNotMatch(s,/tochas-antigas-relatadas/);
});

test('contrato atual dos agentes existe e aponta a Bíblia',()=>{
  assert.ok(existsSync(new URL('../docs/equipe-5-agentes/00-CONTRATO-ATUAL.md',import.meta.url)));
  const c=r('docs/equipe-5-agentes/00-CONTRATO-ATUAL.md');
  assert.match(c,/BIBLIA\.md/);assert.match(c,/Nada genérico/);
  for(const n of ['01-AGENTE-BUGS','02-AGENTE-COMBATE-VFX','03-AGENTE-MUNDO-AMBIENTE','04-AGENTE-ILUMINACAO','05-AGENTE-HISTORIA'])
    assert.match(r('docs/equipe-5-agentes/'+n+'.md'),/00-CONTRATO-ATUAL\.md/);
});

test('floresta da serra não nasce no centro de abrigo',()=>{
  assert.match(r('mundo-3d-prototype.js'),/serraForestFree\(x,z,r\)&&!WAYSTONES\.some\(w=>Math\.hypot\(x-w\.x,z-w\.z\)<5\+r\)/);
});
