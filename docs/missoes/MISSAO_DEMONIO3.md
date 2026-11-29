# MISSÃO — DEMONIO3: MODELO, COMBATE, IA E VFX

## Comunicação (obrigatório)
- Durante o trabalho, não envie atualizações, explicações, perguntas desnecessárias, listas de progresso ou resumos.
- Ao iniciar, responda somente: **analisando**.
- Ao terminar, responda somente uma destas frases: **concluído com sucesso**, **concluído com falhas**, ou **não foi possível concluir**.
- Não publique relatório gigante (nem resumo de centenas de linhas). Registre evidências técnicas essenciais no PR/commit e deixe a conversa limpa.
- Não espere por imagens, agentes, revisores ou CI para tarefas que você mesmo consiga executar com segurança. Produza suas próprias capturas, testes, inspeções, benchmarks e evidências. Se algo externo for realmente indispensável e não puder ser substituído, documente objetivamente o bloqueio e conclua o que for possível.

## Contexto e entrada
O usuário enviará o novo modelo GLB criado por ele e vídeos de referência de combate. Não comece a alterar o personagem antes de analisar os arquivos fornecidos. Se os anexos ainda não estiverem disponíveis, aguarde-os sem ficar falando.
O personagem atual Enemy3 será substituído pelo novo **Demonio3**. Demonio3 é uma identidade própria; não copie ataques, combos, VFX, ritmo ou personalidade de outros inimigos/bispos.

## 1. Modelo GLB — otimização e substituição
- Preserve integralmente a identidade visual, materiais, texturas, silhueta e todas as animações existentes.
- Faça auditoria do GLB (geometria, materiais, texturas, animações, rig, compressão e dependências) e reduza o tamanho em MB ao máximo possível **sem perda visual perceptível e sem remover, quebrar, renomear indevidamente ou degradar animações**.
- Teste a compatibilidade de técnicas de otimização (ex.: compressão de geometria/Draco ou Meshopt, otimização e redimensionamento criterioso de texturas, conversão para formatos eficientes quando suportados pelo pipeline, remoção de dados realmente redundantes). Não aplique cegamente; compare visualmente e valide animações, rig, materiais e carregamento no runtime.
- Salve o asset final como **Demonio3.glb** (nome consistente no código e nos caminhos). Não mantenha o novo e o Enemy3 antigo simultaneamente como personagens ativos: remova/substitua Enemy3 no jogo, seus registros, spawns, referências, configurações e assets obsoletos quando seguro. Faça busca completa por referências quebradas.
- O preview/render de validação deve exibir apenas o modelo final Demonio3, não duas versões lado a lado. Pode gerar imagens de comparação temporárias para QA, mas não as inclua como apresentação final do personagem.
- Faça auditoria visual do modelo: corrija apenas defeitos inequívocos (artefatos, rig/mesh quebrado, clipping ou inconsistências acidentais), preservando seu estilo. Aprimore discretamente as garras: mais afiadas, legíveis e naturais, sem exagero, sem deformar mãos e sem tornar o design genérico. Se não houver ferramenta adequada para edição segura, não invente alterações destrutivas; resolva por técnica apropriada ou explique o bloqueio no PR.

## 2. Identidade e combate
Demonio3 usa as garras como arma central. O combate deve ser agressivo, rápido, técnico, contínuo e responsivo, com pressão por combos sucessivos — sem pausas artificiais de vários segundos entre ataques.

- Reutilize e estude todas as animações presentes no GLB. Catalogue os movimentos e identifique quais servem a ataques, transições, esquivas, deslocamentos e combos. Combine-as com transições/blending e timing apropriados para formar cadeias variadas e coerentes.
- Não repita sempre o mesmo golpe/combinação. Crie um conjunto de combos com sequências, variações, finalizadores e transições contextualmente apropriadas, mantendo leitura clara e sem animações repetidas de maneira óbvia.
- Remova a respiração/idle respiratório solicitado pelo usuário; não adicione animação de respirar. Preserve os demais idles úteis.
- Corrija a limitação/bloqueio de intervalo de ataque que faz o segundo golpe ou golpes consecutivos não causarem dano. Audite cooldowns, attack state, hit windows, cancel windows, combo chaining, hit registration e reset de estado. Não permita hits duplicados indevidos, mas permita que cada golpe válido de uma sequência acerte corretamente.
- Não deixe que animação e hitbox se desincronizem. Hitboxes devem seguir as garras/arma e cada ataque possuir janela de dano explícita, com validação de alcance, direção, colisão e prevenção de dano duplicado por alvo no mesmo golpe.
- Faça combos contínuos sem travar o jogador em recovery excessivo. Permita cancelamentos/transições somente quando apropriados e preserve balanceamento, telegraph e fairness.

## 3. IA tática e mobilidade
Demonio3 deve parecer inteligente e estudar o comportamento do jogador, sem padrões aleatórios:
- Detectar distância, direção, movimentação, esquiva e tentativa de fuga; adaptar a escolha de ataques.
- Usar dash para reposicionar, aproximar, perseguir quem está fugindo, flanquear/recuperar distância ou escapar de situação perigosa, inclusive durante a lógica de combate quando isso for seguro.
- Não usar dash ou skill aleatoriamente nem ficar repetindo a mesma resposta. Use critérios, cooldowns, condições, telemetria simples e prioridades legíveis.
- Escolher ataques e habilidades por contexto (distância, oportunidade, recuperação do jogador, risco, estado atual, cooldown e espaço da arena), evitando ataques impossíveis de evitar, tracking injusto, teleporte visualmente estranho ou perseguição sem limites.
- Evitar exploits de movimento, ataques fora da arena, atravessar paredes, teletransportes e CPU excessiva. Se o jogador fugir, perseguir de forma inteligente sem entrar em loop.

## 4. VFX de garras e habilidades
Antes de criar/alterar efeitos, estude profundamente os VFX existentes do Enemy3 e o sistema de efeitos do jogo. Identifique o que funciona, o que está genérico, o que tem fumaça excessiva, poluição visual, timing ruim, baixa qualidade, efeitos redundantes ou pouco legíveis. Faça uma direção visual coerente e exclusiva para Demonio3.
- Melhore os VFX atuais do Enemy3 que serão herdados por Demonio3, sem apenas aumentar partículas ou adicionar fumaça. Busque efeitos refinados, impactantes, limpos, com boa composição, timing, contraste, trajetória e leitura de impacto.
- VFX de garra devem acompanhar precisamente o movimento e a direção dos golpes; ter trail/slice, impacto e feedback de acerto diferenciados conforme a sequência, sem efeitos repetitivos ou exagerados.
- Preserve desempenho mobile/PC: controlar partículas, transparências, overdraw, shaders, luzes dinâmicas e alocações; oferecer fallback/escala de qualidade se o sistema já possuir.
- Claude está autorizado a criar **até duas habilidades novas** centradas nas garras/poder do próprio Demonio3, somente se forem originais, tecnicamente sólidas, visualmente marcantes, úteis no combate e realmente necessárias. Não precisa criar duas; qualidade > quantidade. Não usar fumaça genérica, explosão genérica, aura genérica ou reskin de habilidades de outros personagens.
- Estude referências de qualidade e combate de Genshin Impact (fluidez, animação, feedback, clareza, composição e leitura), mas não copie seus personagens, VFX, assets, nomes, ataques ou identidade. Pesquise também referências técnicas relevantes e use conhecimento próprio; pesquisa não é limite para soluções melhores.
- Pode usar ferramentas, softwares, sites e técnicas externas que sejam legalmente acessíveis e apropriadas, sem restrição artificial. Não compre serviços, não use credenciais/dados privados e não introduza dependências pagas sem autorização.

## 5. Direção de qualidade e iniciativa
- O usuário autoriza sugestões e melhorias adicionais que sejam claramente relevantes e elevem o jogo. Avalie criticamente e implemente somente melhorias comprovadamente úteis, coerentes com a identidade do Demonio3 e sem scope creep.
- Nada genérico, malfeito, só cosmético, improvisado ou copiado. Não concorde automaticamente com soluções ruins: escolha a melhor técnica e explique apenas no PR se houver decisão relevante.
- Não sacrificar qualidade, identidade, acessibilidade de leitura, desempenho, estabilidade ou compatibilidade mobile para um efeito bonito no PC.
- Respeite arquitetura e convenções existentes. Não refatore sistemas não relacionados. Não faça alterações destrutivas, não apague assets compartilhados, não force push nem contorne proteções. Faça backup/commit seguro conforme o fluxo do repo.

## 6. Implementação, validação e QA
Faça uma investigação inicial completa: estrutura do personagem Enemy3, carregamento de GLBs, animação, IA, combate/dano, hitboxes, dash, skills, VFX, spawn/admin, arena e testes. Planeje antes de editar.
- Trabalhe em branch e abra **um PR único** para esta missão.
- Teste por conta própria no jogo real e/ou ambiente de execução mais próximo possível. Faça QA de: carregamento do GLB otimizado; todas as animações preservadas; aparência/rig; combos e segundo golpe registrando dano; hitboxes; VFX; habilidades; dash/perseguição e adaptação à fuga; estados/cooldowns; regressões; FPS/uso de memória; PC e mobile/fallback.
- Produza evidências de teste próprias (capturas/vídeos curtos, logs, métricas e passos reproduzíveis) e anexe ao PR. Não dependa de outro agente para produzir evidência. Se uma validação real não for possível, diga exatamente qual, não finja que foi feita.
- Execute checks disponíveis, testes automatizados e CI. Investigue falhas; não rotule falhas recorrentes como “flaky” sem evidência. Não espere indefinidamente: faça o máximo que estiver ao seu alcance, registre o bloqueio externo real e não mergeie com verificações essenciais falhando ou desconhecidas.
- Compare tamanho do GLB antes/depois e registre MB e percentual economizado. Verifique se nenhuma animação foi perdida e se o visual não sofreu degradação visível.
- Confirme que Enemy3 antigo não permanece ativo nem existem referências/assets quebrados. Remova arquivos temporários, renders de QA, prompts de missão e resíduos criados por você, quando seguro e antes do merge; mantenha apenas os arquivos necessários ao jogo e evidências úteis no PR.
- Ao finalizar, se todas as validações essenciais estiverem verdes, PR sem conflitos, revisão técnica concluída, evidência real anexada e nenhum problema conhecido relevante, faça merge. Se algum critério não estiver atendido, **não faça merge**; deixe o PR aberto com o bloqueio objetivo.
- Não declare sucesso sem evidência verificável. Faça merge somente de alterações desta missão e não inclua mudanças não relacionadas.

## Critério final
Demonio3 precisa ter um GLB enxuto sem perda perceptível, visual preservado e refinado, garras aprimoradas, animações originais aproveitadas, combate rápido em combos contínuos, hit registration corrigido, IA adaptativa com dash/perseguição inteligente e VFX exclusivos de qualidade. O resultado deve parecer um inimigo desenvolvido profissionalmente, não um protótipo genérico.
