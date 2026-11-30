# Matriz de continuidade — campanha das sete galáxias (proposta A5)

> **STATUS: CANDIDATO 0.2 — NÃO É CÂNONE APROVADO.** Matriz de auditoria e migração. Não aplicar flags novas nem alterar saves até o criador revisar o Cânone Mestre.

**Main auditada:** 1b280bc0d9a912380fd6c2f9bda165b19b3f5009 (25/11/2026, Mod 361).\
**Documento narrativo relacionado:** CANONE-MESTRE-7-MUNDOS-PROPOSTA.md.

## 1. Fontes e grau de autoridade

| Fonte | Conteúdo | Uso correto |
|---|---|---|
| docs/GALAXIA-1-ROTEIRO-INTEGRAL-E-DIRECAO.pdf | Roteiro original de Galáxia 1, prólogo e Atos I–VI. | Fonte primária para fatos explicitamente descritos. |
| docs/MARCO-0-AUDITORIA-GALAXIA-1.md | Comparação histórica entre PDF e jogo. | Auditoria antiga; não substitui o PDF. |
| docs/roteiro/M1–M8 | Transcrição/revisão e execução dos atos. | Referência de implementação; conferir divergências. |
| docs/roteiro/M13–M14 | Revisão de Atos II–III e VHAZRAEL. | Evidência de decisões/pendências técnicas, não aprovação automática de todo o texto. |
| docs/narrativa/ato-1-eldoria-roteiro-v1.md | Alternativa com personagens/eventos adicionais. | Proposta histórica não aprovada; preservar. |
| docs/eldoria/implementacao-pesquisa.md | Pesquisa e notas de implementação. | Material de trabalho; não chamar v1 de fonte de verdade. |
| act1-flow.js–act6-flow.js e prologue-flow.js | Diálogos, etapas e transições atuais. | Estado implementado, não canon por si só. |
| galaxies3d.js | Menu das sete galáxias. | UI atual; contém contradição de nomenclatura (Avareza/Preguiça). |
| #673/#682 — integração Mod 361 | Jornada Sakura/Neve/Castelo integrada à main. | Estado técnico confirmado; função dramática não aprovada. Não editar a branch Codex #665. |

## 2. Arquitetura de save encontrada

| Armazenamento | Campos/uso observados | Risco para a revisão |
|---|---|---|
| sevenSins3DCampaignV6 | Objeto principal; version 6, act1Rev 2, questStep, act1Sub, coins, playerName, awakeningSeen, actCardSeen, XP, inventário, bestiário, conquistas e flags de chefes. | Não renomear/remover campos sem migração idempotente. |
| seven-sins-3d-side | Estado separado das missões opcionais: ervas, pingente, abrigos; state/progress. | IDs e vendedores atuais são provisórios. |
| seven-sins-3d-map-v4 | POIs e array waystones. | IDs de abrigos precisam permanecer estáveis ou ser migrados. |
| seven-sins-3d-prologo-ceu | Flag de cena do prólogo. | Skip/reload deve evitar repetir a retirada de asas. |
| seven-sins-3d-guide-wings | Estado de asas do guia. | Não confundir com asas do protagonista, recuperadas no mundo 4. |
| seven-sins-3d-clock | Relógio/ambiente. | Não é progresso narrativo. |
| seven-sins-3d-graphics | Qualidade gráfica. | Fora do canon; preservar. |
| Save da tela de galáxias | galaxies3d.js recebe objeto com unlocked e celebrate. | Chave física do armazenamento ainda precisa ser localizada no runtime grande; não inventar. |

### Campos de campanha observados

- Identidade e início: version, act1Rev, playerName, awakeningSeen, actCardSeen.
- Progressão: questStep, act1Sub, journeyEnemyIndex, mountainIndex, bishopsDefeated.
- Ato I: captorsTaunted, childrenFreed, wardenTaunted, wardenDefeated, portalOpened, portalRewardClaimed, vhazraelRewardClaimed.
- Ato II: vorgazhekRewardClaimed.
- Ato III: coatOwned, coatOn, zarkhaelClaimed.
- Ato IV: scrollOwned, veraxionClaimed.
- Ato V/VI e legado: owned, sword, lateFound, lateFoundStep, lateFightIndex, lateBossClaimed, gauntletIndex, finaleClaimed; nomes/uso exato precisam de conferência no runtime antes de migrar.
- Progressão complementar: xp, stats, achievementsClaimed, bestiary, bestiaryRewarded, shopVisited, playSeconds, ledgersFound.
- Missões opcionais: state locked/available/active/ready/done, progress e recompensa única. A PR #670 corrige restauração de available, teto de progresso e escopo local de waystones; não altera o conteúdo narrativo.

## 3. Mapa atual de etapas

| Ato | questStep | Subetapas atuais | Evento principal | Campos/flags observados | Próximo checkpoint |
|---|---:|---|---|---|---|
| Prólogo | 0 | cenas do céu/despertar | missão, remoção de asas/aura, nome do jogador | awakeningSeen, playerName, actCardSeen; flags de prólogo separadas | chegada à vila |
| I — Eldória | 1–8 | act1Sub; 1 tem 0–1, 3 tem 0–2, 4 tem 0–3 | vila, floresta, gaiolas, esgotos, guardião, VHAZRAEL | journeyEnemyIndex, mountainIndex, captorsTaunted, childrenFreed, wardenTaunted/Defeated, portalOpened/RewardClaimed, bishopsDefeated, vhazraelRewardClaimed | Ato II começa em 8/9 |
| II — Cinzária | 9–14 | act1Sub reutilizado como act2Sub | viagem, cidade, guardas, vulcão, laboratório, VORGAZHEK | vorgazhekRewardClaimed, bishopsDefeated; migrateAct2Step move antigo passo 10 para 11 | cidade de neve |
| III — Invernália | 15–19; passo 20 não usado no mapa atual | act1Sub reutilizado | estrada/casaco, cidade, estalagem/armadilha, incêndio, caverna de gelo, ZAR'KHAEL, verdade do Anjo | coatOwned, coatOn, zarkhaelClaimed, bishopsDefeated | Ganância leva o Anjo; Ato IV começa em 21 |
| IV — Torre | 21–24 | act1Sub = piso 1–7 e subetapas da estrada | torre de sete pisos, pergaminho, VÉRAXION, queda, pessoa misteriosa | scrollOwned, veraxionClaimed, bishopsDefeated | Coliseu |
| V — Coliseu | 25–26 | act1Sub = jornada/chegada/round | oito rounds, quatro elites, Espada Celestial | owned/sword e flags de recompensa; conferir persistência exata | Deserto |
| VI — Deserto | 27–30 | act1Sub = jornada, fragmentos, revanche 0–4, fases da Ganância/epílogo | estátua, quatro fragmentos, quatro revanches, Ganância em três formas, Inveja | lateFound, lateFoundStep, lateFightIndex, lateBossClaimed, gauntletIndex, finaleClaimed; unlock 2 | Galáxia 2 |

**Alerta:** act1Sub é reutilizado por vários atos. Um save em um subpasso pode ser interpretado errado se a nova narrativa mudar a quantidade ou a ordem de cenas sem migração explícita.

## 4. Matriz de cena e recuperação — Galáxia 1

| ID estável proposto | Estado atual | Interação/resultado | Reação de NPC necessária | Falha e retomada |
|---|---|---|---|---|
| p0.heaven | questStep 0; cena heavenScene | aceitar missão; asas/aura removidas uma vez | Deus encerra a missão; guia já aguarda | skip/reload não repetir retirada nem travar nome |
| p0.awakening | awakeningSeen/playerName | despertar e escolher nome | guia usa nome salvo | recarga durante input reabre pergunta sem duplicar card |
| g1.a1.village | questStep 1 | falar com vendedor, comprar/recusar suborno | vendedor reage à compra/recusa | salvar antes/depois da conversa não repetir cobrança |
| g1.a1.forest | questStep 2/journeyEnemyIndex | derrotar ondas | guia e sobreviventes reconhecem avanço | morte/reload preserva inimigos restantes |
| g1.a1.cages | questStep 3/act1Sub/childrenFreed | usar chave e resolver encontro | sobreviventes reagem sem duplicar resgate | skip da cena não repetir transformação/recompensa |
| g1.a1.sewers | questStep 4/act1Sub/mountainIndex | atravessar massacre, pista, caverna e buraco | pista aponta ao guardião | retornar à superfície não apaga objetivo |
| g1.a1.portal-warden | questStep 5/6/wardenDefeated | derrotar guardião e abrir portal | guardião/guia reconhecem portal aberto | repetir luta não paga duas vezes |
| g1.a1.vhazrael | questStep 7/8/vhazraelRewardClaimed | dimensão e chefe | fala de VHAZRAEL reflete a dívida e a vitória | morte/reload reinicia arena, não o Ato I |
| g1.a2.road | questStep 9 | atravessar vale/serra/ponte até Cinzária | guia reconhece sinais da Ganância | checkpoints por trecho, sem teleporte obrigatório |
| g1.a2.city | questStep 10; Mod321 substituiu a cidade antiga e migrateAct2Step leva saves do passo 10 direto ao 11 | funções antigas de bandido/duelo ainda existem no módulo, mas não presumir que sejam alcançáveis no fluxo atual | se recuperadas, NPCs reagem ao encontro; se removidas, registrar a decisão | migração step10→11 deve ser idempotente e preservar recursos |
| g1.a2.gate | questStep 11 | vencer dois guardas | guardas reconhecem invasão | derrota não consome chave |
| g1.a2.volcano-lab | questStep 12/act1Sub 0–4 | laboratório, chave, ouro, galeria e trono | prisioneiros/guia respondem às descobertas | cada subpasso salva; porta não pode ficar sem chave |
| g1.a2.vorgazhek | questStep 13–14 | portal e chefe | VORGAZHEK reage aos livros de dívida | recompensa única; eruption/cutscene retoma após reload |
| g1.a3.invernalia | questStep 15–16 | casaco, pescador, moradora, estalagem | NPCs reagem ao horário e à busca do Anjo | compra do casaco não duplica custo |
| g1.a3.trap | questStep 17 | porão, fuga, cidade em chamas, guia | sobreviventes reconhecem resgate | checkpoint antes/depois da fuga |
| g1.a3.ice-dimension | questStep 18 | caverna, controles invertidos, mini-chefe, portal | guia dá pistas, não resolve puzzle | inverter controles sempre retorna ao normal após sair/reload |
| g1.a3.zarkhael | questStep 19 | chefe e revelação humana/5% | guia reage à pergunta do protagonista | duelo do Anjo precisa de motivo explícito e retomada segura |
| g1.a4.tower | questStep 21–22 | sete pisos e pergaminho | sobreviventes/guardas reagem ao avanço | cada piso é checkpoint; 5º piso é descanso |
| g1.a4.veraxion | questStep 23–24 | chefe, passado e queda da torre | pessoa misteriosa revela identidade por etapas | cena de colapso não pode repetir nem prender o jogador |
| g1.a5.colosseum | questStep 25–26 | oito rounds e Espada Celestial | Sandra/rival reconhece cada round | round atual salvo; rewardClaimed evita duplicação |
| g1.a6.desert | questStep 27 | estátua e fragmentos | Sandra explica encaixes sem resolver pelo jogador | fragmentos não somem após reload |
| g1.a6.rematch | questStep 28/act1Sub 0–4 | revanches nas quatro dimensões | cada Bispo reconhece a primeira derrota | ordem e índice persistem |
| g1.a6.greed | questStep 29 | três formas e epílogo | Anjo/Sandra respondem ao estado final | forma atual e rewardClaimed persistem |
| g1.a6.unlock-envious | questStep 30/unlocked=2/celebrate=2 | Inveja rouba alma da Ganância e mundo 2 desperta | Sandra e guia reconhecem novo objetivo | desbloqueio só uma vez; reabrir menu mostra mundo 2 |

## 5. Matriz proposta — mundos 2–7

| Mundo | Estado inicial | Loop principal | Escolha com consequência local | Falha/retomada | Flags candidatas |
|---|---|---|---|---|---|
| 2 Inveja | mundo 2 desbloqueado; alma da Ganância roubada | espelhos, cópias, recuperar nomes e identidade | revelar verdade ou preservar memória de um NPC | puzzle e cópia reiniciam no último espelho ativado | envy.namesRestored, envy.mirrorTruth, envy.soulRecovered |
| 3 Preguiça | corrente do mundo 3 visível | reativar relógios e acordar bairros | acordar um NPC ou manter seu descanso enquanto salva os demais | cada sino ativado vira checkpoint | sloth.bells, sloth.awakenedNPCs |
| 4 Soberba | mundo 4; recuperar asas/aura | subir a cidade vertical e enfrentar tribunal | usar poder para proteger ou provar superioridade | checkpoint por torre/piso; asas não se perdem por morte | pride.wingsRestored, pride.trialChoice |
| 5 Gula | mundo 5 | interromper cadeia de consumo e redistribuir alimento | priorizar distrito A/B; altera diálogos e recursos opcionais | pontos de distribuição persistem | gluttony.routes, gluttony.districtA/B |
| 6 Ira | mundo 6 | investigar origem da guerra e interromper retaliação | entregar ou proteger prisioneiro-testemunha | batalhas podem ser repetidas sem duplicar recompensa | wrath.testimony, wrath.factionTrust |
| 7 Luxúria | mundo 7 | atravessar ilusões e recuperar lembranças verdadeiras | preservar lembrança ou aceitar perda | cada memória estabilizada vira checkpoint | lust.memoryTruth, lust.acceptance |

Esses flags são nomes candidatos. Não criar no runtime até o roteiro e a migração serem aprovados.

## 6. Modelo de estado recomendado

Não substituir V6 diretamente. Depois da aprovação, introduzir um estado versionado que mantenha campos legados durante a transição:

    {
      version: 7,
      narrativeVersion: "a5-canon-1",
      sceneId: "g1.a1.village",
      actId: "g1.a1",
      substep: 0,
      legacy: { questStep: 1, act1Sub: 0 },
      flags: {},
      choices: {},
      npcRelations: {},
      worldUnlocks: [1],
      rewardClaims: []
    }

Regras:
1. sceneId é estável e independente da ordem visual das cenas.
2. Cada ato tem substep próprio; não reutilizar act1Sub para todos os atos.
3. Toda recompensa tem ID de claim e é aplicada uma vez.
4. NPCs derivam falas do estado salvo, nunca de variável efêmera.
5. Cada cena tem checkpoint explícito, ação de skip idempotente e caminho de retomada.
6. Migração V6→V7 é pura, testada, idempotente e preserva moedas, XP, nome, compras, bestiário, conquistas, mapa, missões e desbloqueios.
7. Se uma etapa antiga não puder ser identificada com certeza, retomar no início do checkpoint seguro da mesma etapa; nunca zerar toda a campanha.
8. Não converter o save em V7 antes de existir teste de fixture para cada faixa de questStep e subpasso.

## 7. Testes de aceitação obrigatórios

- Novo jogo: prólogo, escolha de nome, skip e reload.
- Save V5 e V6 em cada faixa de questStep; V6 com act1Rev 1 e 2.
- Cada subpasso de cada ato: salvar, recarregar, repetir diálogo, morrer e voltar.
- Cutscene concluída/skipada não concede duas recompensas.
- Recompensa de cada Bispo e de cada missão opcional é única.
- NPCs reagem ao estado salvo após reload.
- Mapa: waystones/POIs restaurados; missão de Eldória conta apenas os três IDs locais.
- Galaxy unlock: mundo 2 só abre após conclusão do Ato VI; outros mundos permanecem bloqueados até os requisitos.
- Dados inválidos (NaN, Infinity, array, objeto, step fora do intervalo) não liberam missão, item ou mundo.
- Playwright/WebGL em paisagem e retrato; depois teste de toque/Android físico quando disponível.
- Fotos/vídeo inspecionados manualmente; relatório sem console/page errors e sem aceitar screenshot que não mostre o evento.

## 8. Protocolo de playtest narrativo

Amostras pequenas servem para encontrar confusão e ritmo ruim; não provam efeito universal. Fazer primeiro teste formativo com 5–8 jogadores, corrigir, e repetir com outra amostra. Não explicar a história antes do teste.

Depois de cada cena, perguntar sem induzir:
1. Qual é seu objetivo agora?
2. Que pergunta você quer ver respondida?
3. O que o NPC queria e o que ele temia?
4. O que mudou por causa da sua escolha?
5. Qual imagem, objeto ou frase ficou na memória?
6. O que você faria em seguida?

Registrar:
- se o jogador consegue repetir o objetivo sem ajuda;
- se identifica pelo menos uma pista antes da revelação;
- se distingue o que é fato, suspeita e mentira;
- se percebe a consequência da escolha no NPC/ambiente;
- se o motivo sensorial retorna com significado novo;
- onde pula diálogo, fica parado ou pede orientação;
- se a pausa de exploração recupera a atenção depois de tensão alta.

### Rubrica de aceitação por cena

Pontuar cada item 0–2: 0 = falha; 1 = parcial; 2 = claro. Cena não passa com 0 em objetivo, continuidade ou retomada.

| Critério | 0 | 1 | 2 |
|---|---|---|---|
| Objetivo | jogador não sabe o que fazer | precisa de marcador/ajuda excessiva | consegue explicar e localizar o próximo passo |
| Curiosidade | segredo sem pista | uma pista ambígua | pergunta específica + duas pistas observáveis |
| Personagem | NPC só entrega exposição | desejo é percebido, mas não a contradição | jogador explica desejo, medo e limite |
| Agência | escolha cosmética | muda fala/recompensa pequena | muda reação/estado persistente e é percebida |
| Memória | motivo não é notado | motivo lembrado sem significado | motivo retorna e o jogador percebe a reinterpretação |
| Ritmo | cena longa sem ação/pausa | tensão e alívio pouco equilibrados | alternância clara de ação, exploração e recuperação |
| Continuidade | save/skip perde estado | retoma com uma correção manual | reload/skip/morte retoma no mesmo objetivo sem duplicar recompensa |

Não usar a pontuação como “nota científica”. É uma ferramenta de revisão interna; comparar observações e falas dos jogadores, não apenas somar números.

## 9. Coordenação e áreas protegidas — revalidação 26/11/2026

A lista abaixo foi conferida no GitHub contra a main `ba2cb22e4135703dc2fb8a19927da8ccd3b06f32` (Mod 372). Estados e áreas são dinâmicos; não usar o histórico Mod 361 como lista de reservas atual.

- **A5 — #691:** branch `agentes/a5/canon-proposal-mod361-20261125`; SHA de código validado `5e3a9db28ca216ac12cc85eada2fdfe08af0349d`; aberta, pronta para revisão, mergeable, 69 à frente/0 atrás e 14 paths. Produção A5: câmera narrativa de Téo, fluxo/transação principal, testes e QA. `build-info.js` é idêntico à main (Mod 372); sem alteração de loader/cache ou caverna. Os quatro documentos desta pasta continuam candidatos não canônicos.
- **A3 — #709:** aberta, pronta para revisão, HEAD `8cb0d21f0fa0b2ed0aceb287953d495a5a512f2b`; cipós/folhagem e testes. Não compartilha paths com #691.
- **A1 — #710:** aberta, pronta para revisão, HEAD `e64204ffcfe871ef4202b025a25390f5d4aa09ee`; workflow de captura contínua e teste da ferramenta visual. Não compartilha paths com #691.
- **A4 — #711:** aberta/Draft, HEAD `c38da27c59cf6f46cdb966b42682a912352430ba`; aurora de baixo custo, teste e A/B. Não compartilha paths com #691.
- **A2 — #712:** aberta, pronta para revisão, HEAD `1e55eacf0effdb4a260e75f6ccaee02c38284b83`; Passagem do Julgamento, teste de combate e QA. Não compartilha paths com #691.
- **Codex — #665:** aberta/Draft, não mergeable, base antiga `3a60b58ea1cb4dd8a34e71c5322b64d2ef74acd2`, HEAD `99ccbfede7a6e76396758c7eecdd14a7cfc0f906`. Compartilha `act1-flow.js` e `mundo-3d-prototype.js` com #691, mas os hunks foram comparados e são separados (Sakura/`sakuraRest` vs. câmera/Téo/noite). Não editar a branch Codex.
- **Claude — #515:** aberta/Draft, plano documental da caverna; área protegida. Não editar nem reinterpretar o escopo.
- **Integrações confirmadas:** #670, #673, #682 e #685–#690 estão fechadas com merge. Elas são histórico integrado, não reservas ativas.

Nenhuma das PRs #709–#712 compartilha arquivos alterados com #691. #665 compartilha dois caminhos, mas os hunks permanecem distintos; preservar ambos se houver integração futura. Revalidar SHA, base e paths imediatamente antes de qualquer atualização.

## 10. Sequência de implementação após aprovação

1. Aprovar a lista de pecados e os nomes dos personagens.
2. Congelar o Cânone Mestre e publicar roteiro aprovado por ato.
3. Corrigir os documentos de execução (M1–M14) sem apagar os históricos; arquivar versões antigas só após revisão.
4. Criar IDs estáveis de cena e matriz de checkpoints.
5. Implementar prólogo/Ato I com transições e flags aprovadas.
6. Reescrever Atos II–VI em PRs pequenas, preservando sistemas de mapa, combate, dimensões, loja, clima e câmera.
7. Implementar mundos 2–7 em entregas separadas, com loop de gameplay próprio.
8. Implementar migração V6→V7 e testes de fixtures.
9. Validar percurso completo, saves, NPCs, screenshots/vídeo e Android físico.
10. Só então retirar flags antigas e documentos obsoletos, após aprovação explícita.

## 11. Pendências de auditoria

- Localizar no runtime grande a chave física do save de galáxias (a API usa unlocked/celebrate, mas a chave não foi identificada).
- Conferir o uso real de lateFound/lateFightIndex/lateBossClaimed/gauntletIndex/finaleClaimed em cada cena.
- Conferir a persistência exata da Espada Celestial e de Sandra.
- Verificar se a rota Sakura é obrigatória, opcional ou apenas ambiental.
- Conferir os NPCs reais de Eldória e aprovar vendedores antes de religar missões.


## 12. Matriz de aplicação crítica da pesquisa

A pesquisa informa hipóteses de design; não garante uma reação emocional. Separar modelos teóricos, estudos experimentais, revisões de escopo e observação do nosso próprio playtest.

| Base e tipo de evidência | Efeito pretendido no jogador | Técnica narrativa/jogável proposta | Risco de abuso ou falha | Como testar no RPG |
|---|---|---|---|---|
| **Curiosidade — Loewenstein (1994), modelo teórico de lacuna de conhecimento.** | Formar uma pergunta específica que o jogador queira responder. | Apresentar uma pista concreta antes da explicação: recibo numerado → mesma marca na gaiola → livro de cobrança. | Mistério vago, pistas invisíveis ou informação escondida sem possibilidade razoável de descoberta. | Perguntar o que o jogador quer descobrir e que pista sustenta sua hipótese; verificar se ele identifica a pergunta sem ajuda. |
| **Suspense — Lehne & Koelsch (2015), modelo psicológico teórico.** | Antecipar um resultado incerto que importa para alguém ou algo já conhecido. | Mostrar o risco (crianças na mata), indicar sinais (luz, ruído, marcas) e alternar aproximação, silêncio e encontro. | Jumpscare constante, ameaça sem regras ou ansiedade prolongada sem resolução. | Depois da cena, perguntar qual perigo o jogador esperava e o que ainda era incerto; observar se a tensão sobe e depois diminui. |
| **Transporte narrativo — Green & Brock (2000), quatro experimentos sobre absorção em narrativas.** | Integrar atenção, imagem mental e afeto ao percurso, não apenas ao texto. | Fazer o jogador caminhar pelo lugar, observar objetos e ouvir falas curtas enquanto o cenário confirma a informação. | Cutscene longa, exposição redundante ou ambiente tão carregado que a pista principal se perde. | Comparar o que jogadores lembram do espaço e da conversa; observar pausas, abandono de diálogo e orientação no mapa. |
| **Agência e controle — Green & Jenkins (2014), revisão/enquadramento teórico de narrativas interativas.** | Fazer a ação do jogador expressar intenção e responsabilidade, sem exigir ramificações impossíveis de sustentar. | Escolha local (examinar ou seguir) com consequência de interpretação e diálogo; ambas as rotas reconvergem no objetivo principal. | Escolha cosmética, consequência imperceptível ou falsa promessa de salvar alguém quando o roteiro não permite. | Perguntar o que mudou por causa da escolha e se a consequência foi percebida; conferir o estado persistido após reload. |
| **Escolha moral e responsabilidade — Arrambide et al. (2022), estudo misto N=19 em um jogo; Holl & Melzer (2022), análise quantitativa de decisões disponíveis no jogo.** | Conectar uma decisão a um personagem e a uma consequência compreensível, sem presumir que todos atribuem o mesmo peso moral. | Apresentar trade-off legível, contexto suficiente e reação posterior do personagem; permitir que o jogador explique sua razão. | Tratar uma escolha binária como teste universal de caráter ou usar estatísticas de um jogo como regra sobre todos os jogadores. | Registrar a escolha e perguntar por que foi feita, qual personagem importou e que consequência o jogador esperava; comparar razões, não só percentuais. |
| **Autonomia, competência e vínculo — Ryan, Rigby & Przybylski (2006), quatro estudos de motivação em jogos.** | Apoiar senso de escolha, domínio das ações e relação com personagens. | Dar objetivo legível, interação que o jogador consegue executar e NPC com desejo, medo e limite observáveis. | Confundir autonomia com quantidade de botões; confundir vínculo com NPC que elogia o herói. | Perguntar se o jogador entendeu as opções, se sentiu capaz de agir e o que sabe sobre o NPC; combinar relato com observação. |
| **Memória emocional — Kensinger (2009), revisão de evidência comportamental/neural.** | Favorecer lembrança de um detalhe central e sua reinterpretação posterior. | Repetir um único motivo sensorial (a marca/recibo) em outro contexto, com significado ampliado. | Acumular símbolos, depender apenas de sofrimento ou presumir que emoção melhora a memória de todos os detalhes. | Após um intervalo, perguntar qual objeto/frase ficou e o que significa agora; não exigir que o jogador recorde detalhes periféricos. |
| **Personagens e conexão — Arrambide et al. (2022), estudo misto N=19; Zaini et al. (2025), scoping review de 69 estudos; Zaini et al. (2026), piloto N=15.** | Construir personagem por motivação, ação, performance e consequência, não por biografia despejada. | NPC demonstra objetivo, medo e contradição em gesto, escolha e reação; o protagonista também age para alterar a situação. | Tratar revisão de escopo como prova causal ou generalizar um piloto pequeno para todos os jogadores. | Perguntar o que o NPC queria, o que temia e por que agiu assim; comparar respostas entre jogadores sem presumir unanimidade. |
| **Ritmo e recuperação — síntese de design baseada nos modelos de suspense e nos playtests.** | Alternar antecipação, ação, descoberta e alívio para que o jogador consiga processar o que ocorreu. | Usar a vila como pausa legível antes da floresta; depois do encontro, permitir exploração curta e retorno ao objetivo. | Escalada contínua, pausas sem função ou ritmo tão lento que o objetivo se perde. | Registrar duração, skips, momentos de desorientação e resposta às perguntas de objetivo; ajustar por trecho, não por regra universal. |

### Fontes verificadas e limites de interpretação

- Loewenstein, G. (1994). *The Psychology of Curiosity: A Review and Reinterpretation*. Psychological Bulletin, 116(1), 75–98. https://doi.org/10.1037/0033-2909.116.1.75 — modelo teórico de curiosidade como lacuna percebida de conhecimento.
- Lehne, M. & Koelsch, S. (2015). *Toward a General Psychological Model of Tension and Suspense*. Frontiers in Psychology, 6, 79. https://doi.org/10.3389/fpsyg.2015.00079 — modelo teórico que relaciona conflito, incerteza, previsão e importância emocional.
- Green, M. C. & Brock, T. C. (2000). *The Role of Transportation in the Persuasiveness of Public Narratives*. Journal of Personality and Social Psychology, 79(5), 701–721. https://doi.org/10.1037/0022-3514.79.5.701 — quatro experimentos; transporte inclui imagem mental, afeto e foco atencional. Não é estudo específico de RPG 3D.
- Green, M. C. & Jenkins, K. M. (2014). *Interactive Narratives: Processes and Outcomes in User-Directed Stories*. Journal of Communication, 64(3), 479–500. https://doi.org/10.1111/jcom.12093 — revisão e enquadramento teórico; destaca controle do usuário e estrutura mais flexível, sem prometer efeito uniforme.
- Ryan, R. M., Rigby, C. S. & Przybylski, A. (2006). *The Motivational Pull of Video Games: A Self-Determination Theory Approach*. Motivation and Emotion. https://doi.org/10.1007/s11031-006-9051-8 — quatro estudos relacionando autonomia, competência e vínculo com experiência de jogo.
- Kensinger, E. A. (2009). *Remembering the Details: Effects of Emotion*. Emotion Review, 1(2), 99–113. https://doi.org/10.1177/1754073908100432 — revisão: emoção pode favorecer detalhes centrais de forma seletiva; não melhora igualmente todos os detalhes.
- Zaini, A. et al. (2025). *Character-Driven Storytelling Design for Digital Games: A Scoping Review*. Games and Culture. https://doi.org/10.1177/15554120251380423 — mapeia 69 estudos; 48% empíricos segundo a revisão. É mapa do campo, não estimativa causal.
- Zaini, A. et al. (2026). *Action Before Empathy: How Player Agency Shapes Emotional Connection in Interactive Narrative*. CHI EA '26. https://doi.org/10.1145/3772363.3799339 — piloto com N=15 em uma cena de negociação de Detroit: Become Human; evidência exploratória, não generalizável.

- Arrambide, K., Yoon, J., MacArthur, C., Rogers, K., Luz, A., & Nacke, L. E. (2022). *“I Don’t Want To Shoot The Android”: Players Translate Real-Life Moral Intuitions to In-Game Decisions in Detroit: Become Human*. CHI '22, N=19, estudo misto; amostra pequena e um único título. https://doi.org/10.1145/3491102.3502019.
- Holl, E. & Melzer, A. (2022). *Moral Minds in Gaming: A Quantitative Case Study of Moral Decisions in Detroit: Become Human*. Journal of Media Psychology, 34(5), 287–298; análise de conteúdo/estatísticas do jogo, não estudo direto de empatia dos jogadores. https://doi.org/10.1027/1864-1105/a000323.

## 13. Sequência de amostra

A sequência completa **“A marca no recibo”** está em [SEQUENCIA-AMOSTRA-ELDORIA-PROPOSTA.md](SEQUENCIA-AMOSTRA-ELDORIA-PROPOSTA.md). Ela preserva a transação de 5 moedas do roteiro M2, acrescenta uma inspeção opcional e reconvergente e demonstra como uma pista visual pode reaparecer em outro ato. É amostra de tom e estrutura, não aprovação de fala, NPC, flag ou mudança de runtime.


## 14. Auditoria de elenco e continuidade — fatos do runtime vs decisões pendentes

Esta seção é uma auditoria de código/documentação, não uma autorização para alterar o roteiro. Os itens marcados como proposta precisam de revisão do criador.

| Área | Fato verificado na main | Risco de continuidade | Encaminhamento candidato |
|---|---|---|---|
| Vendedor principal de Eldória | `act1TalkLabel()` aponta para `villageVendors[1]`; `act1Interact()` executa `vendorScene()` e `SPEAKERS.vendor` é **Téo · Provisões**. O objetivo antigo dizia “vendedor de frutas”. | A PR #691 corrige somente o texto do HUD para “Pergunte a Téo sobre o Pecado da Ganância”; o rótulo do falante continua **Téo · Provisões**. A regressão verifica ambos; não altera cena, fala, custo de 5 moedas ou função narrativa. A identidade do vendedor principal já é inequívoca no runtime, embora o nome continue provisório no roteiro M2. |
| Elenco das missões laterais | `eldoria-npc-life.js` e `eldoria-village-talk.js` registram Bento, Téo e Lia como vendedores conversáveis. `sidequests3d.js` ainda mostra “Mara · Ervas” e “Nara · Artesanato”; esses nomes não aparecem nos registros ativos consultados. Os IDs continuam `ERVAS`, `FRUTAS`, `ARTESANATO`. | Fato de runtime: `trySideQuestTalk(vendor)` consulta `questForGiver(sideState,vendor.shortName)`; os shortNames ativos são `ALIMENTOS`, `PROVISÕES`, `FRUTAS`. Portanto, somente `FRUTAS` encontra giver compatível; Flores de Vigília e Pedras que Lembram continuam sem oferta acessível no controlador atual. A PR #670 foi deliberadamente limpa: não remapeia essas categorias nem canoniza Bento/Téo/Lia. A PR #691 propõe preservar Mara/Nara como givers não comerciais com `questGiverId` independente de `shortName`; a decisão exige revisão narrativa e implementação própria após aprovação.
| Pingente atribuído a Lia | A oferta chama a pessoa de “meu filho”, depois de “pingente da mãe dele”; a entrega diz “Ela gravou o nome dele”. O giver aparece como `Lia · Frutas`, mas a relação exata entre Lia, a mãe e a criança não está narrativamente consolidada. | A fala alterna primeira e terceira pessoa e deixa ambíguo quem perdeu o pingente e quem gravou o nome. A PR #670 não altera falas nem pronomes após a separação do conteúdo provisório. Manter como contradição aberta; não corrigir por suposição antes da revisão do elenco.
| Gaiola e crianças | `act1-flow.js` mantém `childrenFreed`; a função de abertura da jaula marca a gaiola aberta, mas a cena seguinte transforma as duas crianças em Seguidores. O teste `tests/a5-vendor-rescue-actual.test.mjs` confirma que abrir a jaula não incrementa estatística de resgates. | O nome da flag pode ser lido como “crianças salvas”, embora o fato persistido seja a abertura da gaiola. | Tratar a flag como estado técnico de jaula aberta; não usá-la como prova de sobreviventes. Uma renomeação exigiria migração e regressão de save, não é necessária para esta revisão narrativa. |
| Estalajadeiro e filha | Em `act3-flow.js`, o estalajadeiro diz que aceitou prender o herói porque o demônio prometeu libertar sua filha; o demônio o mata e admite que nunca cumpriria a promessa. | A filha vira uma pessoa ausente sem destino conhecido; não se sabe se está presa, morta, escondida ou se a promessa foi inventada. | Resolver explicitamente em cena/diálogo posterior ou marcar como gancho deliberado. Não acrescentar uma morte fora de tela sem evidência/decisão. |
| Origem do protagonista e regra dos 5% | `zarkhaelDefeatScene()` revela que o protagonista talvez não seja completamente anjo; `angelTruthScene()` explica que anjos têm corpo físico e 5% do poder real neste mundo, enquanto o protagonista pode usar todo o poder por ter nascido humano. | O jogador recebe uma regra importante, mas ainda não sabe por que Deus o escolheu, como sua natureza mudou nem quais limites concretos a regra impõe ao Anjo-Guia. | Preservar o mistério, mas estabelecer limites observáveis e um motivo dramático para o duelo com o Anjo; a luta não deve parecer um teste sem consequência. |
| VÉRAXION | `act4-flow.js` conta que ele veio da Terra há 50 anos, perdeu a mãe após um meteoro, viu a justiça ser comprada, aceitou poder da Ganância e matou centenas de milhões; depois demonstra arrependimento. | A explicação pode soar como absolvição se a dor passada substituir a responsabilidade pelos crimes. | Manter causalidade e arrependimento, mas deixar claro que compreender a origem não desfaz o dano nem obriga o jogador a perdoá-lo. |
| Pessoa Misteriosa / Sandra | No Ato IV, ela diz que era um quinto Bispo e quer destruir a Ganância; no Ato V se transforma em demônio para entrar no Coliseu; no epílogo do Ato VI revela o nome Sandra e o gênero com “você era mulher esse tempo todo?”. | A revelação atual depende de surpresa de gênero, enquanto motivação, disfarce, confiança e passado ainda precisam carregar o impacto. | Fazer a revelação principal ser identidade, intenção e risco assumido; gênero pode ser informação normal, não o clímax. |
| Cela no Ato VI | `greedPhase3Scene()` diz “Como vocês escaparam da cela?” e chama o Anjo e a Pessoa Misteriosa para a luta; a captura e a localização dos dois na cela não são estabelecidas claramente nas cenas anteriores de `act6-flow.js`. | O jogador pode perguntar quando os aliados foram capturados e como chegaram à arena. | Inserir uma batida visual curta de captura/encarceramento ou reescrever a fala para corresponder ao que o jogador realmente viu. |
| Sete pecados na tela de galáxias | `galaxies3d.js` lista Ganância no mundo 1 e Avareza no mundo 3 (duplicação semântica); o mundo 7 aparece como Luxúria, mas o subtítulo menciona “um sono mais pesado que correntes”, que sugere Preguiça. | A lista tradicional fica sem Preguiça e repete Ganância/Avareza; o texto de ambientação do mundo 7 aponta para outro pecado. | A proposta 0.1 usa Preguiça no mundo 3 e mantém Luxúria no 7, mas a ordem dos mundos 3–7 não está confirmada pelo PDF consultado. Aprovar a taxonomia e revisar nome, subtítulo, mapa e tela juntos. |

### Fontes de runtime para esta auditoria

- [`act1-flow.js`](../../act1-flow.js), [`act3-flow.js`](../../act3-flow.js), [`act4-flow.js`](../../act4-flow.js), [`act6-flow.js`](../../act6-flow.js) — falas, cenas e etapas.
- [`eldoria-npc-life.js`](../../eldoria-npc-life.js) e [`eldoria-village-talk.js`](../../eldoria-village-talk.js) — perfis e nomes dos NPCs ativos.
- [`sidequests3d.js`](../../sidequests3d.js) — nomes e categorias das missões laterais.
- [`galaxies3d.js`](../../galaxies3d.js) — taxonomia e subtítulos visíveis da tela de galáxias.
- [`docs/roteiro/M2-ATO1.md`](../roteiro/M2-ATO1.md), [`M3-ATO2.md`](../roteiro/M3-ATO2.md), [`M4-ATO3.md`](../roteiro/M4-ATO3.md), [`M5-ATO4.md`](../roteiro/M5-ATO4.md), [`M6-ATO5.md`](../roteiro/M6-ATO5.md), [`M7-ATO6.md`](../roteiro/M7-ATO6.md) — resumos de produção e limites registrados.

**Atualização pós-Mod 361:** a main atual é `1b280bc0d9a912380fd6c2f9bda165b19b3f5009`. A PR #670 foi integrada pelo conjunto #682. O QA A5 do SHA `2a4b7ea0b1e9619c66360ef1009682ffc9662299` terminou SUCCESS: 104/104 testes Node nativos, três abrigos registrados por toque e recuperados após reload, e rollback comprovado quando o storage da vila lança `quota exceeded`. Isso valida progressão/save, não resolve a autoria dos givers.

O call-site foi reaberto na main: `trySideQuestTalk(vendor)` chama `questForGiver(sideState, vendor.shortName)`; `questForGiver` compara igualdade exata com `q.giver`. Os vendedores atuais são Bento/`ALIMENTOS`, Téo/`PROVISÕES` e Lia/`FRUTAS`. As missões usam `ERVAS`, `FRUTAS` e `ARTESANATO`; portanto, somente Lia encontra correspondência. `VILLAGE_TALK` contém Bento, Téo e Lia, mas não Mara ou Nara. O defeito de acesso continua real; a escolha de elenco permanece pendente de aprovação e está detalhada em `ELDORIA-GIVERS-MISSOES-PROPOSTA.md`.


## 15. Auditoria de integração pós-Mod 361 e decisão dos givers

### Estado verificado na main

- `sidequests3d.js`: as definições são `ervas → ERVAS` (Mara · Ervas), `pingente → FRUTAS` (Lia · Frutas) e `abrigos → ARTESANATO` (Nara · Artesanato).
- `eldoria-village-talk.js`: as conversas ativas são `bento`, `teo` e `lia`, além de moradores genéricos. Não há conversas de Mara ou Nara.
- `eldoria-npc-life.js`: os perfis de vendedor ativos incluem Bento, Téo e Lia; não há perfis nomeados Mara/Nara.
- `mundo-3d-prototype.js`: a conversa de banca passa `vendor.shortName` a `questForGiver`. Os shortNames são `ALIMENTOS`, `PROVISÕES` e `FRUTAS`.
- A cena principal do Ato I é acionada junto a `villageVendors[1]`, isto é, Téo · Provisões. `act1-flow.js` já identifica o falante como Téo · Provisões; o objetivo antigo dizia “vendedor de frutas”. A revisão 0.2 corrige apenas esse texto de HUD e seu teste, sem alterar cena, custo, falas ou progressão.

### Recomendação candidata

Manter Bento, Téo e Lia como vendedores com categorias de estoque próprias. Não converter `shortName` em identidade narrativa. Preservar Mara e Nara como personagens distintos e torná-los givers não comerciais, caso o criador aprove a presença de ambos:
- **Mara:** herbalista/cuidadora comunitária; a coleta das Flores de Vigília ajuda moradores que não conseguem dormir desde o desaparecimento das crianças. Sua presença deve mostrar cuidado prático, não uma loja adicional.
- **Nara:** descendente do artesão que talhou as pedras de abrigo; acompanha os marcos e quer saber se ainda reconhecem quem atravessa a mata. Sua missão ganha sentido de memória, pertencimento e orientação.
- **Lia:** permanece a vendedora de frutas e giver do pingente. Antes de fechar o diálogo, definir se ela é a mãe que gravou o nome no pingente ou se está guardando o objeto de outra mãe; a redação atual alterna “meu filho”, “mãe dele” e “ela” sem estabelecer essa relação.

Essa opção preserva as vozes já escritas para Mara/Nara e evita atribuir arbitrariamente uma história de herbalista ou de artesão a Bento/Téo. Como alternativa de menor elenco, Bento poderia assumir Flores somente após reescrever a missão em torno de alimentos/infusões; Téo poderia assumir uma missão de rota/provisões, mas isso exigiria substituir a história do avô artesão. Não recomendo essas trocas sem reescrita explícita.

### Interface técnica proposta (somente após aprovação)

Introduzir identidade de missão separada da categoria de estoque: `questGiverId` no objeto de interação e `giverId` na definição da missão. `shortName` continua servindo apenas à loja. `trySideQuestTalk` recebe o ID explícito; NPCs não vendedores podem usar o mesmo fluxo. Os IDs de missão (`ervas`, `pingente`, `abrigos`) permanecem estáveis, então uma alteração apenas de metadado de giver não deve exigir migração de save; ainda assim, testar V6, reload e retry antes de publicar.

### Critérios de aceitação

1. Cada giver correto oferece, retoma, recebe e conclui somente sua missão.
2. Categorias de estoque não iniciam missões por coincidência de texto.
3. Estado `available/active/ready/done` sobrevive a reload.
4. Entrega de Pedras exige os três IDs locais; recompensa não duplica.
5. Falha de armazenamento mantém missão e recompensa recuperáveis.
6. O objetivo principal aponta para Téo · Provisões, que é o NPC realmente acionado.
7. O pingente tem referente e pronome inequívocos.
8. O percurso touch permite chegar aos NPCs sem atravessar balcões ou bloquear o jogador.

Esta matriz e a proposta de givers continuam **NÃO CANÔNICAS** até revisão do criador.


## 16. Revalidação do baseline e do QA — Mod 372 (26/11/2026)

A main atual é `ba2cb22e4135703dc2fb8a19927da8ccd3b06f32`; a PR #691 tem SHA de código validado `5e3a9db28ca216ac12cc85eada2fdfe08af0349d`, compare 69/0 e 14 paths. O blob de `build-info.js` é o mesmo na main e na branch A5 (`f8e6c8b9b9fba777cb8ed2e8c65c63a3e51613d7`), Mod 372.

O [QA direcionado A5 #45752769283](https://github.com/PHBritoDev/Jogo-2-2.5D/actions/runs/45752769283) terminou SUCCESS: 117/117 testes, sintaxe e Chromium/Three aprovados, gameplay PASS. O [artifact #15086989492](https://github.com/PHBritoDev/Jogo-2-2.5D/actions/runs/45752769283/artifacts/15086989492) foi baixado e inspecionado: 16 PNGs, report e WebM de 27m45s. A cena principal de Téo cobrou 5 moedas (8→3), avançou para a floresta e persistiu `questStep=2`, `act1Sub=0`, objetivo e noite no save V6 após reload. Em seguida, o harness rearmou o fixture para validar Vila/Mata/Caverna 3/3 após reload e quatro caminhadas touch grounded, sem teleporte. Zero erros JS, console ou HTTP.

A evidência não aprova Android físico/FPS, nem oferta/entrega de sidequests ou givers Mara/Nara. A #671 continua aberta, sem aprovação do candidato 0.2. O finding de câmera comprimida no abrigo da Mata está separado na #713, PROPOSTO para A1.

## 17. Revalidação de narrativa e baseline — Mod 377 (28/11/2026)

### Estado da branch e validade do QA

- **Main:** HEAD `70e3abfd6d6ad50196d2106f6d8ad0533889f02d`, marcador `Mod 377`. A PR #720 está fechada e suas mudanças de combate/VFX já pertencem à main.
- **A5:** PR [#691](https://github.com/PHBritoDev/Jogo-2-2.5D/pull/691), HEAD `d5133dc6776708fec77adc8c99d58b91aebb9672`, ainda Draft. O compare atual `main...agentes/a5/canon-proposal-mod361-20261125` está divergente: **74 commits à frente / 51 atrás**, 14 caminhos no diff, `mergeable=true`. Esse sinal do GitHub não substitui revisão de integração. Não sincronizei, não fiz merge e não alterei a main.
- O QA exato do HEAD A5, [run #45815031332](https://github.com/PHBritoDev/Jogo-2-2.5D/actions/runs/45815031332), terminou SUCCESS; o artifact [#15118498797](https://github.com/PHBritoDev/Jogo-2-2.5D/actions/runs/45815031332/artifacts/15118498797) foi inspecionado no checkpoint de 27/11. Ele valida o fluxo implementado de Téo, cobrança de 5 moedas, handoff, save/reload V6 e registro dos três abrigos. **Não valida o candidato narrativo 0.2, as decisões de cânone, Android físico nem a integração do HEAD antigo com a main Mod 377.** Não foi iniciada outra gravação.

### Fatos e lacunas revalidados na main

1. **Taxonomia dos sete mundos.** `galaxies3d.js` ainda apresenta Ganância (1), Inveja (2), Avareza (3), Soberba (4), Gula (5), Ira (6) e Luxúria (7). Avareza repete semanticamente a Ganância; Preguiça não aparece. O candidato de substituir o mundo 3 por Preguiça continua sendo **proposta**, não decisão do autor. A fonte consultada até aqui confirma mundo 1 = Ganância, mundo 2 = Inveja e recuperação de asas/aura no mundo 4; a ordem dos mundos 3 e 5–7 continua pendente de aprovação.
2. **Ato II / Cinzária.** `M3-ATO2.md` e `docs/jornada/README.md` registram que o antigo Distrito da Ferrugem, beco, mina e canal foram substituídos pela jornada Eldória–Cinzária; a narrativa nova do Ato II ficou provisória. `act2-flow.js` conserva definições de cenas antigas de bandidos e da Pessoa Misteriosa, mas seu comentário de Mod 321 diz que o fluxo provisório as pula; `migrateAct2Step` leva saves antigos do passo 10 ao 11. **A existência de funções antigas no módulo não prova que essas cenas estejam alcançáveis no percurso atual.** Antes de recuperá-las, é necessário conferir o fluxo jogável e preservar a migração dos saves. A rota atual tem cerca de 1,3 km, mas o documento da jornada declara que a narrativa da cidade ainda não foi escrita e que não há crianças ali.
3. **Givers e missões laterais.** `sidequests3d.js` ainda define os givers `ERVAS`, `FRUTAS` e `ARTESANATO`; os vendedores ativos registrados em `eldoria-village-talk.js` usam `ALIMENTOS`, `PROVISÕES` e `FRUTAS`. A igualdade exata em `questForGiver` deixa apenas `FRUTAS` coincidente. A auditoria anterior do call-site `trySideQuestTalk(vendor)` está registrada no comentário [#7118389333 da issue #671](https://github.com/PHBritoDev/Jogo-2-2.5D/issues/671#issuecomment-7118389333). Não remapear Mara/Nara para Bento/Téo por conveniência técnica: a identidade dos givers continua aguardando decisão narrativa.
4. **Pingente de Lia.** Permanecem as frases “meu filho”, “pingente da mãe dele” e “Ela gravou o nome dele”. Elas não esclarecem se Lia é a mãe, se guarda o objeto de outra mãe ou quem gravou o nome. É uma ambiguidade real de referente/pronome, não uma licença para inventar parentesco.
5. **Cela no Ato VI.** `greedPhase3Scene()` ainda pergunta “Como vocês escaparam da cela?”, mas o fluxo de cenas de `act6-flow.js` não estabelece claramente quando o Anjo e a Pessoa Misteriosa foram capturados. Manter como lacuna até adicionar uma batida de captura aprovada ou ajustar a fala ao que o jogador realmente viu.
6. **VHAZRAEL.** `M14-VHAZRAEL-E-POLIMENTO.md` registra a confirmação do autor: **VHAZRAEL — O Ceifador dos Condenados**, dimensão **A Câmara dos Condenados**. Preservar o nome e os identificadores internos legados; não reabrir essa decisão como se fosse hipótese.
7. **Mod 377 / Rito do Olho.** A PR #720 acrescentou uma sequência visual de 12 batidas à terceira forma da Ganância. Isso é uma apresentação de combate/VFX, não estabelece por si só um novo acontecimento, motivação ou fato de cânone. A proposta narrativa não deve transformar o nome técnico do efeito em novo evento da história.

### Limite da fonte original nesta revalidação

Foram relidos `MARCO-0`, as transcrições/revisões M1–M7, M8, M13 e M14, além dos documentos de jornada e do runtime citados acima. **O PDF binário de 21 páginas não pôde ser extraído nesta execução**: a leitura UTF-8 falha no conteúdo binário e o download direto não ficou disponível. Portanto, esta seção não declara nova conferência literal do PDF nem eleva transcrições resumidas à condição de cópia integral. Os rótulos `[PDF]` já existentes no Cânone Mestre permanecem vinculados à auditoria anterior e devem ser reconferidos quando a extração do original estiver acessível.

### Próxima etapa narrativa, sem alterar runtime

- Manter os quatro documentos do candidato 0.2 como **NÃO CANÔNICOS**.
- Submeter ao autor as decisões de taxonomia dos mundos 3 e 5–7, destino narrativo da rota Cinzária, elenco/givers de Eldória, referente do pingente e explicação da cela no Ato VI.
- Depois da aprovação, produzir roteiros por capítulo e um plano de migração de cenas/flags/saves. Até lá, não criar nomes, diálogos, givers, flags ou destinos no jogo.


## 18. Revalidação do two-shot de Téo e compactação segura — 29/11/2026

### Evidência de origem

- O artifact [#15118498797](https://github.com/PHBritoDev/Jogo-2-2.5D/actions/runs/45815031332/artifacts/15118498797), do SHA A5 `d5133dc6776708fec77adc8c99d58b91aebb9672`, foi aberto novamente. A captura `00-vendor-dialogue-teo.png` (852×393) mostra herói e Téo visíveis, mas pequenos; a barraca ocupa a maior parte do quadro.
- O report registra `twoShot.complete=true`, ambos os atores com 4/4 amostras visíveis, lado `-1`, deslocamento longitudinal `-4.8`, altura de câmera `3.5` e alvo `0.3`. As tentativas próximas (`0.6`, `-2.4`, `2.4`) não liberaram o corpo do vendedor sob o toldo.
- A limitação não era ausência de visibilidade: o algoritmo encerrava na primeira solução completa, sem comparar uma alternativa mais alta que pudesse manter o enquadramento mais próximo.

### Alteração técnica candidata

- Na branch A5, `chooseStoryTwoShotFrame` agora ordena as combinações por limite inferior da distância câmera→alvo e só encerra quando nenhuma combinação restante pode produzir uma solução mais compacta. A busca mantém o fallback longitudinal quando ele é realmente necessário.
- O teste novo em `act1-flow.test.mjs` reproduz duas soluções completas: a câmera mais alta com offset curto deve vencer a câmera baixa com grande deslocamento longitudinal.
- Nenhuma fala, nome, acontecimento, giver, flag, save ou decisão de cânone foi alterada. Os quatro documentos de narrativa continuam **CANDIDATO 0.2 — NÃO CANÔNICO**; a issue #671 segue aberta sem aprovação.

### QA e integração

- QA do novo SHA `7a094a2928509c2bf681ffe87e26eec8a6a4cd8b`: [run #46320920780](https://github.com/PHBritoDev/Jogo-2-2.5D/actions/runs/46320920780), ainda em execução neste checkpoint. Não há nova evidência visual; o artifact anterior não aprova o patch novo.
- A branch A5 ainda está 75 commits à frente / 62 atrás da main Mod 378. O único caminho da A5 que divergiu na main desde a base é `mundo-3d-prototype.js`; esse arquivo também está em trabalho concorrente de A1 (#714) e Codex (#665). Não o editei nem sincronizei a branch nesta rodada. `act1-flow.js` também está reservado por #665 e não recebeu novo patch.
- Próximo passo: concluir o teste unitário; depois inspecionar a nova captura do two-shot e só então coordenar a reconciliação do arquivo compartilhado. O QA antigo não é transferido para o novo SHA.


## 19. Revalidação de gameplay e continuidade — Mod 382 (30/11/2026)

### Estado real e integração

- **Main:** HEAD `ac0bcb3508868f8f1ee033f03b8f2e9da340f7ec`; `build-info.js` confirma **Mod 382**.
- **A5:** PR [#691](https://github.com/PHBritoDev/Jogo-2-2.5D/pull/691), branch `agentes/a5/canon-proposal-mod361-20261125`, ainda Draft. No QA de produção, o código estava no SHA `72176627ec33f565d84d0e8c94afa9474d90bf1e` (79 à frente / 85 atrás). Os commits documentais posteriores `4fd0b386` e `60e2df7d` atualizaram somente esta matriz; nenhum arquivo de runtime foi alterado. O HEAD/compare atual está registrado no checkpoint mais recente da PR. O GitHub marcar `mergeable=true` não elimina a divergência nem substitui reconciliação.
- A main mudou `mundo-3d-prototype.js` desde a base da A5. Esse arquivo está em trabalho concorrente de A1 [#714](https://github.com/PHBritoDev/Jogo-2-2.5D/pull/714) e Codex [#665](https://github.com/PHBritoDev/Jogo-2-2.5D/pull/665). **Não sincronizei nem editei esse arquivo**, nem toquei nos hunks desses agentes.
- O PDF original continua sendo a fonte primária; a hierarquia corrigida em `docs/eldoria/implementacao-pesquisa.md` existe apenas na branch A5 até eventual integração. Na main, a nota ainda chama o roteiro v1 de fonte de verdade, contradizendo o PDF e M2; a correção documental da A5 permanece pendente de revisão.

### QA exato do HEAD A5

- [Run #46321047658](https://github.com/PHBritoDev/Jogo-2-2.5D/actions/runs/46321047658) terminou **SUCCESS** no SHA `72176627ec33f565d84d0e8c94afa9474d90bf1e`; artifact [#15335505928](https://github.com/PHBritoDev/Jogo-2-2.5D/actions/runs/46321047658/artifacts/15335505928) baixado e inspecionado: 16 PNGs, relatório `passed=true` e WebM de 111.695.675 bytes.
- A primeira atualização documental (`4fd0b386`) gerou [run #46531578337](https://github.com/PHBritoDev/Jogo-2-2.5D/actions/runs/46531578337); a atualização seguinte (`60e2df7d`) gerou [run #46531687010](https://github.com/PHBritoDev/Jogo-2-2.5D/actions/runs/46531687010). Ambos estavam na fila na última consulta. O PASS do SHA de código `72176627` continua válido para os mesmos arquivos de produção, mas a revalidação documental do HEAD atual permanece pendente.
- **Cena principal de Téo:** 9 avanços de diálogo; pagamento de 5 moedas (8→3); save V6 restaurado após reload com `questStep=2`, `act1Sub=0`, noite ativa e objetivo “Investigue o choro de crianças na floresta”. O estado foi conferido antes de o harness rearmar o fixture.
- **Waystones:** Vila, Mata e Caverna ficaram 3/3 `ready` e persistiram após reload. Quatro caminhadas por toque no joystick de produção, sem teleporte: 5,69 m; 48,59 m; retorno 40,13 m; caverna 191,23 m. As quatro terminaram grounded na superfície de degrau, sem erro de página, console ou HTTP.
- O bloco `finalMainQuest` do relatório retorna ao fixture inicial (passo 1, 8 moedas) porque o harness o rearmou **depois** de validar o save pós-Téo, para isolar o teste dos abrigos. Isso não é perda de progresso: `vendorDialogueReload` registra o save pós-cena (passo 2, 3 moedas).

### Fatos narrativos e pendências

1. **Téo / M2:** o runtime da main mantém Téo · Provisões, `ACT1.bribe=5`, a fala de recusa inicial e a transição para a floresta. O QA exato confirma a cobrança e o handoff. Esse trecho corresponde à transcrição M2; não precisa de nova fala nem de novo nome.
2. **Givers:** `sidequests3d.js` ainda define `ERVAS`, `FRUTAS` e `ARTESANATO`, enquanto as categorias de vendedores ativos são `ALIMENTOS`, `PROVISÕES` e `FRUTAS`. A comparação exata deixa somente `FRUTAS` coincidente. Flores de Vigília e Pedras que Lembram continuam sem giver ativo; não associar Mara/Nara a Bento/Téo sem decisão do autor.
3. **Pingente de Lia:** os referentes “meu filho”, “pingente da mãe dele” e “ela gravou” continuam ambíguos. Não inferir parentesco nem reescrever a fala sem decisão.
4. **Two-shot de Téo:** `00-vendor-dialogue-teo.png` mostra os dois atores no quadro, mas pequenos, com a barraca dominando a composição. O report marca 4/4 pontos visíveis para cada ator, mas isso não mede escala projetada suficiente. A busca nova escolheu `side=-1`, `alongOffset=-4.8`, câmera a 3,5 m e distância 3D de 7,83 m. O enquadramento permanece **visível, porém visualmente largo**; não alterei câmera nem controlador nesta revalidação.
5. **Cânone:** a issue [#671](https://github.com/PHBritoDev/Jogo-2-2.5D/issues/671) permanece aberta e sem aprovação do candidato 0.2. Os quatro documentos de proposta continuam **NÃO CANÔNICOS**. Não acrescentei fatos, personagens, falas, givers, flags ou destinos.
6. **Fonte original:** reli Marco 0 e as transcrições M1–M7, M8, M13 e M14, além do runtime citado. A extração binária do PDF de 21 páginas continua indisponível nesta sessão; não alego nova leitura literal do PDF, e as transcrições resumidas não o substituem.

### Próxima ação segura

- Aguardar decisão do criador sobre o candidato 0.2 antes de promover qualquer conteúdo a cânone ou alterar diálogos/givers/flags.
- Antes de integrar #691, reconciliar o hunk A5 de `mundo-3d-prototype.js` com o trabalho atual de A1 #714 e Codex #665; não usar o rótulo `mergeable` como aprovação.
- Manter a PR Draft. O QA acima valida o SHA `72176627ec33f565d84d0e8c94afa9474d90bf1e` em Chromium/SwiftShader; não certifica Android físico nem FPS móvel.
