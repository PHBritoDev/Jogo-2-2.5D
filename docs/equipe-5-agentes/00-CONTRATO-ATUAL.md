# Contrato atual dos agentes (A1–A7) — vale a partir de 10/12/2026

**Leia este arquivo inteiro no começo de TODA rodada.** Ele substitui as regras antigas de `01`–`10`, da `PONTE-QA` e
da issue #519 quando houver conflito. Os arquivos de cada agente (`01`–`05`, `07`) só dizem o foco e a fila de tarefas.

## Por que mudou
Auditoria de 10/12/2026 (PRs, workflows e commits de 25/11 a 10/12):
- **A1–A5 pararam de entregar em 02/12.** Só o A7 fez commits depois disso. 24 das 25 PRs abertas estavam obsoletas:
  eram ferramenta de QA, briefing, relatório ou captura, e nenhuma mudava o jogo.
- Muitas rodadas só **tiraram fotos** ou criaram scripts de captura. O vigia de fotos rodava a cada 6 h em lugares que
  não existem mais (tochas e caverna removidas) e sempre dava "sucesso". Ninguém olhava as fotos.
- **Nenhuma CI rodava a suíte inteira** (1.600+ testes). Agora roda: `.github/workflows/testes-completos.yml`.
- A triagem de PR (`pull_request_target`) dava `startup_failure` em toda PR desde 03/12. Já foi corrigida.

## Fontes da verdade (nesta ordem)
1. O pedido mais recente do criador (Paulo).
2. `docs/historia/BIBLIA.md` e `docs/historia/COMBINADO.md`: história, personagens e o que já foi combinado. **Leia os
   dois inteiros.** O PDF antigo do roteiro e os docs de Valério, "Nome Empenhado" etc. não valem mais.
3. O código da `main`. Docs antigos são contexto; o código é o estado real.
4. `AGENTS.md` e `docs/VISAO-MESTRA-QUALIDADE-VISUAL-E-GAMEPLAY.md`.

## Regras do criador que valem para todos
- **Nada genérico.** Nenhum objeto, NPC, fala ou missão "só para preencher". Cada coisa tem motivo na história da Bíblia.
- **Pesquise antes** de mudar (código atual, Bíblia, referência real). Ex.: a missão "O Santo do Pau Oco" (Mod 415) veio
  do costume real de esconder ouro em santo oco para fugir do imposto do quinto.
- Nomes fixos: os Bispos **VHAZRAEL, VORGAZHEK, ZARKHAEL, VÉRAXION** e o anjo **Aethraziel**. A irmã é **Lira**; a ladra
  de capa vermelha é **Mira**. Não invente nomes para eles.
- Falas em português natural, curtas, sem "me ajude, herói" (regra 7 da Bíblia).
- Celular (Android) primeiro: não suba custo de desenho sem medir.
- Nunca diga que testou o que não testou. Captura no Chromium/SwiftShader **não é** medida de Android.
- **Não mexa em `build-info.js`**: o número do Mod é trocado só na integração (Claude).

## O que conta como entrega
**Entrega = mudança no jogo** que o jogador sente (bug corrigido, combate melhor, lugar com história, cena, desempenho),
com teste e evidência. Não contam como entrega, sozinhos:
- relatório, auditoria, plano, briefing, comentário na #519;
- script de captura, novo workflow de fotos, "harness", A/B de QA;
- foto ou vídeo sem uma pergunta clara ("a câmera atravessa a lona na fala do Téo?").

Ferramenta de QA só entra **junto** da correção que ela prova, na mesma PR.

## Como testar o jogo de verdade (em vez de foto aleatória)
1. Suba o jogo: `python3 -m http.server 4173` na raiz e abra `mundo-3d-prototype.html?debug3d=1`.
2. Use a API de depuração `window.SevenSinsDebug3D` (só existe com `?debug3d=1`). As mais úteis:
   - Lugar e estado: `teleport(x,z)`, `view(yaw,pitch,dist)`, `setHour(h)`, `freeRoam()`, `act1(passo,sub)`,
     `state()`, `storyState()`, `cineState()`.
   - Colisão: `collisionAt(x,z)`, `whyBlocked(x,z)` (diz o que bloqueia: árvore, banca, NPC, água), `objectsNear(...)`.
   - Diálogo e missão: `interact()`, `sideQuestQA()`, `oratoryQA()`, `teo()`.
   - Combate: `killNearby(r)`, `squadInfo()`, `combatQA()`, `bossActor()`.
   - Desempenho: `rinfo()`, `rcalls()`, `renderStats()`, `perfProbe()`.
3. Faça a pergunta, reproduza, corrija, rode de novo e **olhe** a imagem. Exemplo completo: a QA da missão do Santo
   (aceitar → lutar → pegar → entregar) achou dois bugs reais antes do merge.
4. Rode a suíte: `node --test tests/*.test.mjs *.test.mjs`. Os testes de combate precisam de three.js:
   `npm i --prefix /tmp/t three@0.160.0` e `COMBAT_THREE_DIR=/tmp/t/node_modules/three AERIAL_THREE_DIR=/tmp/t/node_modules/three`.
   A CI `testes-completos.yml` roda isso em toda PR. **PR vermelha não é entregue.**

## Rodada (os agendamentos do ChatGPT rodam 1 vez por dia)
1. Leia este arquivo, o seu (`0N-...`), a Bíblia e o COMBINADO. Veja PRs abertas e as issues `[testes] main vermelha` e
   `[vigia do mapa] problema encontrado`. **Se a main está vermelha, consertar isso vem antes de tudo.**
2. Se você tem PR aberta, termine ela (conflito, CI, QA). **Uma PR aberta por agente.**
3. Senão, pegue o primeiro item livre da sua fila (no seu arquivo). Ponha `[A?] trabalhando em: ...` na #519 para ninguém
   duplicar.
4. Branch `agentes/aN/<assunto>`, mudança pequena e completa, teste novo, suíte verde, evidência no corpo da PR
   (o que mudou, como testou, foto/vídeo que responde à pergunta).
5. Não faça merge. Claude integra, troca o Mod e publica.
6. Antes de terminar, tire o item da fila no seu arquivo (na mesma PR) e anote o próximo passo se não acabou.

## Áreas e conflito
- Antes de editar, veja se há PR aberta mexendo no mesmo arquivo/área (`mundo-3d-prototype.js` é grande: diga a função).
- História (falas, cenas, missões) só segue o que a Bíblia/COMBINADO já definem. Ideia nova de história vai como
  proposta curta na #519 para o criador aprovar. Não implemente história nova sem aprovação.

## Robôs do GitHub (o que cada um faz hoje)
| Workflow | Quando | Para quê |
|---|---|---|
| `testes-completos.yml` | toda PR e push na main | suíte inteira; main vermelha abre issue |
| `eldoria-watchdog.yml` | 1×/dia | percorre todos os pontos do mapa e abrigos; falha com foto só onde há problema (colisão no abrigo, erro JS, tela preta, custo alto) e abre issue |
| `a1-agente-autonomo-5min.yml` | 1×/dia (antes a cada 5 min) | testes de save/mapa/história; Codex só se o criador ligar |
| `a1-local-llm.yml` | 1×/dia (antes a cada 15 min) | triagem de issue por modelo aberto pequeno (experimental) |
| `equipe-5-agentes-*.yml` | PR e #519 | checklist da PR e roteamento de pedidos |
| demais (~70) | só quando a PR mexe nos arquivos deles | QA específico de cada sistema |
