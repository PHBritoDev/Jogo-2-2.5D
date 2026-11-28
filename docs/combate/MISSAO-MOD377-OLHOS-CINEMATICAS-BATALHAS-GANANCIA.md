# MISSÃO MOD 377 — OLHOS PRESOS AO RIG, CINEMÁTICAS DE ALTA QUALIDADE, BATALHAS EM ONDAS E REFINO DA GANÂNCIA

**Branch:** `claude/mod377-cinematica-batalha-olhos-combate`  
**Base:** `main` no commit `b3932a9d56bd6969be89b47f456595e674971fda` (Mod 376)  
**Responsável:** Claude — execução completa, sem respostas conversacionais, sem relatório no chat.  
**Autorização:** implementar, testar, abrir PR e, se todos os critérios objetivos e visuais forem satisfeitos, fazer merge da própria PR em `main`. Excluir este arquivo de missão da branch/PR antes do merge (ou em commit final da mesma PR), sem apagar documentação permanente ou evidências.

---

## 0. ORDEM DE EXECUÇÃO E REGRA DE QUALIDADE

Esta é uma missão integrada, não uma lista de ideias. Inspecione a `main` atual e os módulos reais antes de editar. Identifique os sistemas já existentes e reaproveite-os. Não crie um segundo sistema de combate/VFX/câmera se o projeto já tiver um contrato que possa ser estendido.

**Não aceite qualidade genérica só porque o código compila ou o CI fica verde.** O criador reprovou expressamente movimentos genéricos, NPCs parados esperando morrer, um único golpe que elimina todos, efeitos de fumaça sem núcleo, ultimates curtas e cortes de câmera que escondem a ação. Faça iteração audiovisual real até a cena comunicar peso, velocidade, intenção, contato e consequência.

Não limite a investigação nem simplifique a visão artística para terminar rápido. Ao mesmo tempo, não destrua desempenho mobile: preserve as quantidades simultâneas definidas nesta missão e otimize geometria, materiais, IA, animação, pooling, LOD, atualização e carregamento. Se houver queda de FPS, corrija a causa; não reduza silenciosamente a quantidade de combatentes.

Trabalhe em commits pequenos e coerentes, preserve alterações de outros agentes e não faça cherry-pick cego. Não editar diretamente `main`; não reescrever histórico; não tocar em arquivos fora do escopo sem justificativa técnica.

## 1. PRIORIDADE CRÍTICA — PUPILAS LUMINOSAS DENTRO DOS OLHOS

O brilho/pupila vermelho que foi adicionado aos personagens está deslocado: em close-up parece flutuar alguns centímetros à frente dos olhos. Isso ocorre na cinemática de abertura e também na Ganância durante o combate real, dentro da dimensão dela.

Corrigir em todos os usos relevantes:
- Inspecionar os GLBs, hierarquia, escala, origem, orientação, ossos e nomes reais do rig. Não adivinhar posição em coordenadas globais.
- O brilho deve ficar **na superfície/volume do olho, dentro da cavidade ocular**, não alguns centímetros à frente do rosto. Deve parecer uma pupila/olho luminoso embutido, com profundidade e oclusão naturais.
- Ancorar no osso da cabeça/olho ou em sockets locais estáveis do rig. Se o modelo não tiver ossos oculares, criar um ponto local calculado/validado em relação à malha do olho e parentear ao nó correto. A posição, rotação e escala devem acompanhar toda a transformação, animação, dash, voo, ataque, inclinação e troca de fase.
- Não atualizar um ponto world-space fixo independente do personagem. Não usar offset arbitrário que só funcione numa pose.
- Corrigir profundidade, escala, orientação e oclusão para que o brilho não atravesse pálpebras/face nem pareça adesivo colado no ar. Sem aumentar o olho artificialmente.
- Verificar todos os personagens que recebem esse recurso, incluindo Ganância nas fases I/II/III e os personagens da cinemática. Preservar o visual intencional dos modelos.
- Criar teste de transformação: cabeça girando, personagem andando, dash, ataque, voo, transição de fase e câmera em close-up. Capturar ângulos frontal, 3/4 e perfil.
- Se os olhos forem gerados por shader/material, garantir que a solução não dependa de coordenada fixa no mundo nem cause draw calls desnecessários.

**Critério de aprovação:** em close-up e durante movimento, a pupila/brilho permanece anatomicamente dentro do olho e rigidamente sincronizada com o rig, sem flutuação ou separação visível.

## 2. CINEMÁTICA DO NPC — EXECUÇÃO DA GANÂNCIA COM FOICE

A cena atual tem movimento genérico e não corresponde ao pedido. Refazer a coreografia para uma execução fria, limpa, deliberada e cinematográfica:

1. O NPC adulto está presente e vivo, com atuação corporal/facial legível; não deve ficar como manequim sem reação.
2. Ganância aproxima-se caminhando com controle e peso, arrastando corretamente a foice.
3. A foice deve ser arrastada **para trás**, com a lâmina/gume voltado para baixo e raspando o chão de forma coerente com a direção da marcha. A haste, mãos, cotovelos e ombros precisam sustentar a arma; não arrastar de lado. O contato deve permanecer contínuo e alinhado com o movimento, com faíscas/risco de raspagem discretos e sincronizados, sem fumaça genérica.
4. Construir antecipação clara: Ganância percebe/seleciona o alvo, reposiciona os pés, transfere peso, prepara ombro/quadril e conduz a foice por um arco legível.
5. Executa um único corte preciso e rápido, com trajetória e contato convincentes na região do pescoço. A ação deve ser estilizada de fantasia sombria, sem gore explícito.
6. A cabeça separa-se e gira/segue uma trajetória física legível no ar; não pode teleportar, desaparecer cedo ou ficar presa ao corpo. A câmera acompanha a trajetória sem perder a leitura.
7. Enquanto a cabeça ainda está no ar, Ganância continua caminhando sem olhar para trás, com a foice seguindo a física/pose de recuperação. O corpo perde sustentação e cai com peso, permanecendo no chão. A cabeça completa o arco e cai/rola até parar. O timing deve permitir perceber simultaneamente a indiferença de Ganância e a consequência da execução.
8. A cena termina com composição forte e pausa dramática; não encerrar abruptamente nem cortar antes da queda.

Use rig/animações existentes quando forem adequadas, mas pode criar animação procedural/IK/curvas de movimento se os clipes atuais não entregarem a ação. Corrija mãos, pegada, alinhamento da lâmina, root motion, contatos e continuidade. A foice não pode atravessar o chão, corpo ou mãos.

Sem sangue, vísceras ou gore explícito. A força vem de coreografia, silhueta, som, timing, reação e câmera.

## 3. BATALHA CINEMATOGRÁFICA — BISPOS E GANÂNCIA CONTRA ONDAS DE NPCs

A cena atual é reprovada: NPCs ficam parados esperando morrer, um Bispo executa um único ataque e elimina todos, e a animação de ataque continua mesmo depois de não haver alvos. Substituir por uma batalha coreografada, longa, dinâmica, com trocas reais e leitura clara.

### 3.1 Limite de combatentes simultâneos

Manter estes limites **simultâneos vivos no campo**, por personagem:

| Combatente principal | NPCs vivos simultaneamente |
|---|---:|
| Bispo 1 | 10 |
| Bispo 2 | 13 |
| Bispo 3 | 15 |
| Bispo 4 | 17 |
| Ganância | 20 |

Esses valores são o teto e a meta de presença simultânea, não o total de NPCs da cena. Quando um NPC morrer, seu slot deve ser reposto imediatamente por outro NPC da onda, respeitando o limite simultâneo. Não gerar uma quantidade ilimitada de objetos: reutilizar pools/instâncias, reciclar NPCs mortos e limitar efeitos/áudio. Evitar que todos reapareçam no mesmo ponto ou no mesmo frame visual; a reposição deve parecer entrada contínua de reforços, sem quebrar o limite vivo.

Os NPCs devem avançar em grupos e ângulos diferentes, cercar, pressionar e reagir ao comportamento do chefe. Não formar fila reta nem ficar imóveis esperando.

### 3.2 Coreografia e IA

- Usar as animações reais disponíveis nos NPCs e nos Bispos/Ganância. Fazer inventário dos clipes de cada GLB e testar sua semântica visual; nomes de clipes podem enganar.
- NPCs devem atacar, defender, esquivar, recuar, perseguir, reposicionar, saltar, combinar dash + ataque, saltar duplamente quando a animação/controle suportar e reagir a golpes. Se faltarem clipes úteis, criar movimentos procedurais/IK ou clips gerados por código com antecipação, contato, recuperação e apoio de pés. Não deixar os NPCs congelados.
- Bispos e Ganância devem lutar como os chefes reais do jogo: dash ofensivo e evasivo, aproximação e recuo, combos de vários golpes, ataques alternados, contra-ataques, perseguição de alvos e transições entre chão e ar. Não repetir um único golpe em loop.
- Incluir pequenas batalhas aéreas: salto/double jump, dash aéreo, perseguição no ar, troca de ataques e contra-ataques, aterrissagem com peso e retomada da luta. Não manter personagens pairando sem propósito nem permitir animação de voo bugada.
- A luta deve viajar pelo espaço da arena e usar profundidade, alturas e composição; não ocorrer toda no mesmo ponto.
- Cada golpe precisa de antecipação, trajetória, contato, reação do alvo e recuperação. Incluir bloqueios, parries, esquivas, interrupções e combos; não permitir que NPCs morram com um golpe básico por padrão. Vida/dano devem permitir vários ataques e variar de acordo com a força/telegraph do movimento. Golpes especiais podem finalizar, mas precisam ser construídos e legíveis.
- O chefe precisa escolher alvos reais e orientar o corpo/arma para eles. Ao não haver alvo válido, interromper a cadeia ofensiva e voltar a estado coerente; nunca continuar golpeando o vazio por vários segundos.
- Distribuir a pressão: NPCs podem atacar em sequência e em conjunto, mas não sincronizar todos os golpes em um único frame. O chefe deve conseguir responder a vários inimigos sem parecer invulnerável ou executar um ataque que limpa a arena inteira instantaneamente.
- Implementar estados e transições explícitos (approach, circle, attack, combo, defend, evade, chase, airborne, recover, defeated), com interrupção segura, cooldowns e prevenção de loops/teleportes.
- Diferenciar personalidade e estilo dos quatro Bispos e da Ganância. Não clonar exatamente o mesmo combo/IA para todos.

### 3.3 VFX e identidade visual

O criador pediu explicitamente para **remover o VFX novo/genérico que foi colocado nessas cenas cinematográficas** e usar os efeitos de espada/combate que os personagens já possuem no jogo real.

- Auditar e identificar os VFX atuais adicionados especificamente à cinemática. Remover/substituir apenas os efeitos inadequados da cena; não apagar VFX existentes do gameplay.
- Reaproveitar os VFX originais de espada, cortes, impactos, dash e habilidades já existentes nos sistemas de combate. Vincular cada VFX ao golpe, arma, mão, trajetória e frame de contato corretos.
- NPCs também precisam de identidade visual de ataque, mas derivada do arsenal de VFX já existente, com variação por tipo de arma/ataque. Não colocar um rastro genérico idêntico em todos.
- Proibido preencher a cena com nuvens/blobs de fumaça, círculos luminosos genéricos, explosões sem núcleo ou partículas aleatórias que escondam a ação. Fumaça apenas se um evento físico específico realmente exigir, pequena e secundária; não como substituto de impacto.
- O impacto deve ter núcleo/contato visual claro, leitura do arco da lâmina, reação e dissipação controlada. Evitar excesso de bloom e overdraw.

### 3.4 Duração, ritmo e progressão

- Aumentar substancialmente o tempo de tela da batalha. Não usar uma sequência de um único ataque com vitória instantânea.
- Criar atos: aproximação/cerco, primeiro contato, troca de combos, pressão crescente, contra-ataque do chefe, combate aéreo, eliminação gradual e encerramento. Variar ritmo com pausas curtas de leitura e explosões de velocidade.
- A cena deve durar o suficiente para o jogador observar várias trocas completas por chefe; o tempo final deve ser decidido pela coreografia e legibilidade, não por um número arbitrário mínimo. Não acelerar/cortar a cena só para economizar tempo.
- Mortes: reação física, colapso e desintegração em partículas/poeira escura imediatamente após a morte, sem deixar corpos acumulados e sem sangue. A dissolução deve ser rápida e elegante, não um efeito de fumaça que apaga o impacto antes de ser percebido.
- Substituir os mortos por reforços mantendo os tetos simultâneos. A luta só termina após o beat narrativo/condição definida para a cena, não porque um único golpe limpou todos.

## 4. ULTIMATES — TEMPO, CÂMERA E CONTINUIDADE

As ultimates estão rápidas demais e as cenas são cortadas antes de o espectador entender preparação, ação e consequência.

- Auditar todas as ultimates mostradas nessas cenas, tanto dos Bispos quanto da Ganância. Identificar onde timeline, câmera, root motion, efeitos ou transições estão cortando a animação.
- Não truncar o clipe nativo. Respeitar duração útil, antecipação, frame de soltura/contato, follow-through e recuperação. Se a animação original for inadequada, criar/retocar a sequência; não esticar artificialmente com velocidade errada.
- A câmera deve acompanhar o foco dramático: preparação, trajetória, alvo/impacto e aftermath. Usar planos abertos para geografia e close-ups apenas para beats importantes. Não cortar para outra cena no meio do golpe nem abandonar a ação no clímax.
- Separar tempo de coreografia, hit-stop e slow motion. Hit-stop curto e seletivo no contato; slow motion somente em beats importantes, sem congelar tudo nem causar dessincronização entre mixers, VFX, áudio e física.
- Corrigir a cena final de Ganância tentando voar: inspecionar os clipes reais, root motion, eixo de rig, orientação, altura do quadril, asas, colisões e transições. O corpo não pode ficar torto, travado ou tentando subir de modo estranho. Reaproveitar clipes quando adequados; criar correção procedural quando necessário.
- Validar todas as ultimates no jogo real e no preview isolado, com câmera, animação, VFX, som e controle coerentes.

## 5. GANÂNCIA — COMBATE REAL, FASES II/III E COLISÃO COM PAREDES

Bug reproduzível relatado: na fase II/III, Ganância voa e tenta parar em uma parede/superfície alta da dimensão, mas atravessa a geometria. Ao lançar bolas de fogo dessa posição, os projéteis colidem imediatamente com a mesma parede e explodem perto dela.

Corrigir a causa física/espacial, não esconder visualmente:
- Mapear as superfícies altas válidas da dimensão, paredes, arcadas e volumes de colisão. Distinguir superfície visual, superfície caminhável/pendurável e obstáculo sólido.
- Fazer Ganância usar raycast/shape cast ou consulta equivalente para encontrar um ponto de apoio válido, respeitando o volume do corpo, asas, margem de segurança e normal da superfície.
- Impedir atravessamento durante voo, dash, aproximação, pouso/pendurar e transições. Resolver penetração e orientar o corpo de acordo com a superfície. Não teleportar através da parede para chegar ao ponto.
- Validar a trajetória inteira, não só o ponto final. Se não existir superfície segura, escolher um comportamento alternativo válido (voo/mergulho) sem atravessar geometria.
- Bolas de fogo: origem no socket/arma/mão real, trajetória livre e direção para o jogador. Fazer raycast/shape cast a partir da origem e verificar linha de visada; não disparar contra a parede em que a Ganância está apoiada. Se a parede bloquear o tiro, reposicionar/virar/voar para um ponto de disparo válido antes de soltar. Não teletransportar projéteis nem atrasar artificialmente a colisão.
- Garantir que os projéteis não explodam instantaneamente por iniciarem dentro de uma parede, na própria superfície ou dentro do collider da Ganância. Corrigir offset de saída e colisão inicial de forma física, sem tornar a bola de fogo atravessável.
- Testar paredes de diferentes orientações/alturas, proximidade do jogador, disparo para alvos acima/abaixo e saída da superfície.

## 6. NOVO ATAQUE EXCLUSIVO — MERGULHO BALÍSTICO DE RUPTURA

Quando Ganância alcança uma parede/superfície alta, além de bolas de fogo, pode executar um ataque raro e ameaçador:

1. Ganância fixa os pés/corpo numa superfície válida e identifica a posição real do jogador.
2. Faz uma preparação curta, comprimindo o corpo e orientando cabeça/ombros/asa para a trajetória. A parede reage com fraturas/fragmentos somente se o ponto e material justificarem; a ruptura é parte do ataque, não um efeito aleatório.
3. Executa um impulso extremamente rápido em direção ao jogador, como um projétil, quebrando a parede de partida quando aplicável. A velocidade deve ser muito alta, mas a trajetória e o telegraph precisam continuar legíveis.
4. Durante o avanço, usar movimento corporal coerente e rotação controlada; não animar o corpo torto nem atravessar o cenário.
5. Impacto no chão: pequena explosão concentrada de energia/impacto, faíscas e poucos fragmentos, sem nuvem grande de fumaça. O núcleo do impacto deve coincidir com o ponto de contato.
6. O jogador pode esquivar com dash. Deve ser difícil, mas justo: telegraph curto e claro, janela de esquiva testável, dano somente se a trajetória realmente alcançar o jogador e respeitar i-frames/escudo existentes.
7. Ganância deve ter recuperação pós-mergulho e retornar a estado válido. Não encadear o ataque sem intervalo nem ficar presa no chão/parede.

O ataque deve ser exclusivo, integrado ao sistema de combate real, com nome/telegraph coerentes com a identidade da Ganância. Não quebrar controles, vida, dano, i-frames ou câmera do jogador.

## 7. REFAZER A ULTIMATE “I AM ATOMIC” DO PROTAGONISTA

A ultimate atual foi reprovada. A referência de intenção é a cena “I Am Atomic” de *The Eminence in Shadow*, cujo material já foi discutido em briefing anterior. Pesquise também referências técnicas de direção de câmera, energia concentrada, escala, antecipação, silêncio/pressão, expansão e aftermath.

**Não reproduzir personagens, modelos, áudio, frames ou composição exata do anime.** Recriar no universo original do jogo os princípios cinematográficos: presença, calma ameaçadora, carga gradual, controle corporal, energia com núcleo, escala, impacto colossal e consequência.

Problemas atuais:
- Asas aparecem cerca de 10 cm acima do protagonista, flutuando separadas.
- Animação/rotação do buraco negro não convence.
- Ao atingir o inimigo, o efeito vira uma explosão pequena e fraca.
- O conjunto não transmite massa, escala nem clímax.

Requisitos:
- Corrigir primeiro o attachment das asas: parent/skin/socket correto no rig, alinhamento de ombros/escápulas, escala, rotação e transição. Asas devem acompanhar o corpo sem gap visível durante idle, voo, carga e ataque.
- Refazer coreografia de preparação e lançamento com poses fortes, antecipação, movimentos de espada/braços/torso e câmera autoral. O protagonista deve permanecer anatomicamente coerente.
- Buraco negro com núcleo visual definido, lente/curvatura ou distorção controlada, disco/anel de energia com rotação e profundidade convincentes. Não pode parecer uma bola simples ou disco torto. A orientação deve seguir a direção de ataque e a câmera, sem rotação errática.
- O lançamento deve nascer da posição real do protagonista e seguir trajetória até o inimigo selecionado. O alvo precisa reagir e ser o centro do impacto.
- Impacto deve ser gigantesco e multicamada, com núcleo brilhante/escuro coerente, expansão volumétrica, ondas de choque, distorção e reação ambiental. Não substituir escala por uma explosão pequena. Sem fumaça genérica. Reaproveitar VFX de alto nível já existentes no jogo quando fizer sentido; se forem insuficientes, criar VFX original do zero integrado ao motor atual.
- O efeito deve ser grande sem virar uma tela branca/roxa ilegível. Composição, contraste e silhueta precisam continuar legíveis.
- Câmera: estabelecer espaço, aproximar durante a carga, acompanhar liberação, abrir para mostrar escala e voltar ao alvo/aftermath. Não ficar parada, não cortar o impacto, não tirar o protagonista da cena.
- Duração suficiente para preparação, liberação, viagem, impacto e consequência. Sincronizar animação, mixers, VFX, áudio e hitstop.
- Dano/alcance/controle permanecem sob regras de combate existentes; não usar cutscene para aplicar dano fora do alvo ou ignorar i-frames.

Use o briefing anterior `docs/briefings-temporarios/CODEX-ULTIMATE-GANANCIA-ATOMIC-20261122.md` como histórico técnico de referência, mas não confundir a ultimate da Ganância com a ultimate do protagonista. Revalidar contra a main atual.

## 8. TRANSIÇÃO PARA A FASE III DA GANÂNCIA

A animação que toca quando Ganância entra na fase III foi reprovada. O vídeo de referência do criador será uma das duas referências anexadas posteriormente.

- Reexaminar a sequência inteira: gatilho, pausa, preparação, transformação, voo, asas/chifres, câmera, VFX, som e retorno ao combate.
- Não reutilizar a sequência atual só por já existir. Se os clipes estiverem inadequados, criar coreografia nova; se forem aproveitáveis, corrigir root motion, eixos, blend, velocidade, altura e poses.
- A transformação deve ter progressão legível, presença ameaçadora, composição cinematográfica e revelação forte. Evitar transição instantânea, pose genérica, corpo torto ou voo sem sustentação.
- VFX com núcleo e estrutura visível; sem blobs de fumaça. Aproveitar os sistemas existentes de transformação/energia e materiais originais da Ganância.
- Não esconder defeitos com câmera distante: testar também close-up e perfil.
- Preservar HP, fases, armas, habilidades, hitboxes, invulnerabilidade temporária e lógica de combate real.

## 9. CINEMÁTICA DE ABERTURA E ORDEM DA EXPERIÊNCIA

A ordem obrigatória da primeira experiência do jogador é:

1. Jogador abre o jogo pela primeira vez.
2. Aparece a tela original dos planetas/mundos.
3. Jogador escolhe/entra no mundo e joga normalmente.
4. Jogador encontra Deus e conclui o diálogo/introdução narrativa.
5. **Somente depois de terminar o diálogo com Deus**, a cena cinematográfica da marcha/entrada dos Bispos e Ganância pode acontecer, enquanto o jogo carrega os arquivos e o mundo necessário.

A marcha cinematográfica NÃO pode aparecer no boot inicial, antes da tela dos planetas, nem antes do jogador jogar e concluir o diálogo com Deus. Não basta atrasar por timer. Usar estado/progresso real de narrativa e garantir que a cena ocorra no ponto correto do fluxo, sem repetir indevidamente em toda inicialização. Preservar retry, progresso real, cache e retorno seguro em caso de falha.

## 10. TRAVAMENTOS DA CINEMÁTICA, ESPECIALMENTE ACIMA DE 90%

O criador relata stutters/travamentos fortes no celular, principalmente quando a barra chega a 90% ou mais.

Instrumentar e identificar a causa real:
- Registrar duração de frames, long tasks, tarefas de rede, decode de imagem/áudio, parse de GLB, criação de geometria/material, compilação de shaders, GC e troca de cena.
- Não deixar 90–100% esperando uma única operação síncrona enorme. Dividir trabalho pesado em etapas pequenas e permitir frames/render entre elas.
- Fazer carregamento progressivo com prioridade para o que é necessário à próxima cena. Pré-aquecer shaders de forma controlada, sem compilar tudo no mesmo frame.
- Evitar duplicação de GLBs, texturas e mixers; compartilhar recursos quando seguro; descartar corretamente o que não será usado.
- Não iniciar todos os NPCs, animações e VFX da batalha enquanto a cena de loading ainda precisa manter fluidez. Preparar por lotes e ativar no momento adequado.
- A porcentagem precisa continuar representando progresso real. Não falsificar 100%, não esconder erro, não remover diagnóstico/retry.
- Testar Android viewport/CPU/GPU limitados, além de Chromium desktop e mobile emulado. Registrar p50/p95/p99 de frame time, long tasks e pico de memória quando possível. Comparar antes/depois.
- Preservar modo low/medium/high/auto; reduzir detalhe, partículas, resolução de efeitos e frequência de atualização conforme qualidade, sem quebrar coreografia nem reduzir silenciosamente os limites simultâneos dos NPCs.

## 11. MODO ADM — PC E CELULAR

O modo administrativo está desorganizado. Reorganizar responsivamente para desktop e mobile:
- Agrupar controles por domínio (cenas cinematográficas, combate, Ganância/fases, NPCs/ondas, VFX, câmera, diagnóstico/performance, teleporte/testes).
- Hierarquia visual clara, títulos curtos, controles alinhados, espaçamento consistente e estados visíveis.
- Em celular: colunas únicas, alvos de toque confortáveis, sem painel cortado, controles sobrepostos ou rolagem horizontal; permitir recolher grupos.
- Em PC: aproveitar largura, usar colunas quando legível, manter hierarquia e evitar botões gigantes/desnecessários.
- Não criar botões decorativos ou ações que não funcionam. Não remover ferramentas úteis existentes.
- Proteger ações destrutivas/testes que alterem estado; manter feedback de sucesso/falha e diagnósticos.
- Verificar viewport 360×800, 393×852, 852×393 e desktop 1440×900, incluindo zoom 100% e 125%.

## 12. REFERÊNCIAS VISUAIS DO CRIADOR — DOIS VÍDEOS

O criador informou que enviará **somente dois vídeos**:
1. Referência da batalha de VFX/coreografia que os Bispos e Ganância devem ter contra os NPCs.
2. Referência da transformação/entrada da Ganância na fase III.

**Status no momento da criação deste documento: ainda não anexados nesta branch.** Não inventar o conteúdo dos vídeos, não declarar que foram assistidos e não substituir por referências imaginadas. O criador poderá anexá-los à conversa e/ou atualizar esta seção com os caminhos/links acessíveis ao Claude.

Enquanto isso, Claude deve avançar no diagnóstico, attachments de olhos/asas, colisões, projéteis, arquitetura das ondas, organização ADM, performance e auditoria de animações. Para a coreografia final da batalha e o desenho final da transformação de fase III, usar primeiro as referências já existentes no repositório e deixar a comparação final preparada para receber os dois vídeos. Assim que estiverem acessíveis, assistir integralmente, extrair beats, timing, câmera, poses, ataques, reações, efeitos e ritmo, e adaptar ao universo do jogo. Se não estiverem acessíveis, registrar exatamente a limitação e não alegar comparação feita.

## 13. PESQUISA TÉCNICA OBRIGATÓRIA

Ler e aplicar, sem copiar superficialmente:
- Three.js AnimationMixer: `https://threejs.org/docs/pages/AnimationMixer.html` — sincronização de mixers, `timeScale`, atualização por delta time.
- Three.js “Making a Game”: `https://threejs.org/manual/pages/game.html` — delta time limitado e atualização coerente dos mixers.
- Animation Mentor, sword fights: `https://www.animationmentor.com/blog/tutorial-animate-sword-fights-battle-sequences/` — spacing, resistência do corte, contato, reação, clipping e continuidade da arma.
- Princípios de animação: antecipação, ação, follow-through e staging. A ação deve ser entendida visualmente; não colocar muitos eventos simultâneos sem hierarquia.
- Cinematografia de luta: geografia clara, planos abertos quando a ação muda de lugar, close-ups em contatos decisivos, câmera acompanha a ação e não a antecipa.

Referências de pesquisa já consultadas para este briefing:
- `https://threejs.org/docs/pages/AnimationMixer.html`
- `https://threejs.org/manual/pages/game.html`
- `https://www.animationmentor.com/blog/tutorial-animate-sword-fights-battle-sequences/`
- `https://www.videomaker.com/how-to/planning/writing/fight-choreography-planning-and-shooting-your-fight-scenes/`
- `https://www.bloomsburyvisualarts.com/app/downloadpdf?cachepagetype=%24cachepagetype&chapterPdfId=9781315105871-ch-003.pdf`
- `https://ninjutsugaming.com/en/reviews/the-eminence-in-shadow/`

Pesquisar mais referências técnicas se necessário. Registrar o que foi realmente consultado e que decisão de implementação foi influenciada. Não afirmar pesquisa sem leitura.

## 14. PRESERVAÇÃO E NÃO REGRESSÃO

- Não alterar o gameplay fora dos bugs/ataques expressamente descritos.
- Não mudar os modelos GLB originais destrutivamente; preferir attachments, IK, sockets e animações em runtime.
- Preservar ataques, hitboxes, HP, mana, i-frames, escudo, dash, pulo, combos, habilidades, fases, armas, saves, missões, progressão e telemetria existentes.
- Não remover VFX do jogo real: a remoção solicitada é somente dos efeitos genéricos introduzidos nas cenas cinematográficas em questão.
- Não reintroduzir VHAZRAEL com nome antigo, nem substituir modelos/armas atuais.
- Preservar compatibilidade PC/celular, low/medium/high/auto, carregamento real, retry, diagnóstico, cache busting e tela original dos planetas.
- Não alterar `build-info.js` apenas por documentação. Ao integrar código real, atualizar MOD/BUILD/DESCRIPTION de forma coerente para Mod 377.
- Não declarar teste Android físico se foi apenas Chromium/SwiftShader ou emulação.
- Não apagar arquivos permanentes, evidências ou referências do criador. Excluir somente este arquivo temporário de missão no encerramento, como pedido.

## 15. PLANO DE TESTES E CRITÉRIOS DE ACEITAÇÃO

Criar/atualizar testes unitários, integração, browser e QA visual. No mínimo:

**Olhos/rig**
- Ancoragem em movimento, close-up, perfil, 3/4, dash, voo e troca de fase.
- Distância relativa olho-pupila constante em coordenadas locais; sem drift world-space.
- Asas da ultimate presas ao corpo durante idle/carga/voo/ataque.

**Execução do NPC**
- Ordem temporal de aproximação, preparação, corte, separação da cabeça, queda do corpo, continuação da marcha e queda/rolagem da cabeça.
- Sem clipping de foice/mãos/chão; sem teleporte ou desaparecimento prematuro.
- Capturas nos frames de antecipação, contato e follow-through.

**Batalha em ondas**
- Verificar exatamente os tetos simultâneos 10/13/15/17/20.
- Após cada morte, repor o slot sem exceder o limite; testar várias reposições.
- NPCs atacam, defendem, esquivam, perseguem e reagem; não ficam parados.
- Chefe executa combos variados, dash, ataques aéreos e contra-ataques; não continua atacando sem alvo.
- Um NPC não morre de golpe básico único; dano, hitboxes e reações coerentes.
- VFX correspondem aos ataques reais e não escondem a ação.
- Pools e descarte sem crescimento ilimitado de geometrias, mixers, listeners, partículas ou texturas.

**Ganância parede/projétil/novo ataque**
- Sem atravessar paredes/superfícies; sem tiro explodindo no ponto de origem.
- Mergulho balístico quebra parede apenas no ponto de partida válido, percorre trajetória sem clipping, acerta jogador somente se houver contato e respeita dash/i-frames.
- Recuperação e retorno a estado estável.

**Ultimates e fase III**
- Não truncar preparação/ataque/impacto/follow-through.
- Câmera mostra o evento inteiro, impacto em posição correta, VFX com núcleo e escala, sem fumaça genérica.
- Ganância voa e pousa/pendura com corpo alinhado e sustentação convincente.
- Ultimate I Am Atomic: asas presas, buraco negro orientado, impacto grande e legível, aftermath.

**Fluxo/loading/performance**
- Primeira experiência respeita a ordem planetas → jogo → Deus → diálogo concluído → cinemática.
- Cinemática nunca dispara no boot ou antes do diálogo final.
- Progresso real, retry e diagnóstico preservados.
- Frame-time sem travamento concentrado em 90–100%; registrar antes/depois e long tasks.
- PC/mobile e resoluções 360×800, 393×852, 852×393, 1440×900.
- Testar baixa/média/alta/auto e reduzir custo visual sem alterar o número de combatentes.

**Modo ADM**
- Sem overflow, sobreposição, controles inacessíveis ou botões sem ação em mobile e desktop.

A evidência deve incluir vídeos/capturas dos eventos reais, logs de teste, métricas e uma matriz de requisitos. Um screenshot estático não prova coreografia, sincronização ou ausência de stutter. Simulação/SwiftShader não prova FPS de Android físico.

## 16. CONCLUSÃO, PR, MERGE E LIMPEZA

1. Auditar a main atual e listar internamente todos os módulos afetados.
2. Implementar a missão em commits claros.
3. Executar a suíte relevante e regressão geral; corrigir toda falha causada pela branch.
4. Gerar vídeos/capturas em mobile e desktop, com close-ups e sequência completa. Inspecionar visualmente os artefatos, não apenas confirmar que foram gerados.
5. Fazer revisão crítica contra os pedidos do criador: se parecer genérico, apressado, sem contato, sem peso ou com VFX de fumaça, refazer.
6. Abrir PR pronta para revisão, com descrição concisa e evidências. Não encerrar com apenas plano, mock, teste isolado ou documentação.
7. **Autorização expressa do criador:** quando todos os critérios desta missão estiverem satisfeitos, checks relevantes estiverem concluídos e verdes, regressões corrigidas, evidências revisadas e nenhum bloqueador permanecer, Claude está autorizado a fazer merge da própria PR em `main`. Se qualquer critério falhar, NÃO fazer merge; corrigir e repetir.
8. Antes do merge, remover este arquivo temporário da própria branch/PR. Preservar evidências e documentos permanentes.
9. Após merge, verificar o commit da `main`, `build-info.js`, número do Mod e publicação/links. Não declarar deploy concluído sem evidência.
10. **Silêncio no chat:** não enviar resumo, explicação, perguntas de confirmação ou mensagens intermediárias. Todo o trabalho e evidências devem ficar no GitHub/PR. Só sinalizar por meio do estado/artefatos da PR, sem texto conversacional.

**Definição de pronto:** tudo implementado, integrado, testado e visualmente inspecionado; sem bugs críticos conhecidos; qualidade cinematográfica claramente superior à versão reprovada; performance mobile investigada e otimizada; merge confirmado somente após cumprir os critérios.
