# MISSÃO MOD 378 — RECONSTRUÇÃO SONORA DO COMBATE (BISPOS + GANÂNCIA)

**Status inicial:** briefing; não executar geração de áudio até concluir pesquisa, inventário, orçamento e plano de aprovação.  
**Repositório:** PHBritoDev/Jogo-2-2.5D  
**Base auditada:** main em `70e3abfd6d6ad50196d2106f6d8ad0533889f02d` (Mod 377).  
**Escopo fechado:** música de batalha nas cinco dimensões; sons de armas/espadas dos seis combatentes definidos; dash dos mesmos seis combatentes.  
**Não iniciar Claude com relatórios longos no chat.**

---

## 1. OBJETIVO E PADRÃO DE QUALIDADE

Reconstruir a identidade sonora do combate porque os sons atuais foram considerados genéricos, repetitivos e desagradáveis pelo criador. O resultado deve soar autoral, memorável, emocional e profissional — não como uma coleção de efeitos aleatórios de IA.

Direção emocional:
- **Música de batalha:** épica, tensa, nostálgica e cinematográfica. Deve criar a sensação de que o confronto está escalando e ficando mais perigoso.
- **Armas:** peso, material, velocidade e personalidade de quem ataca devem ser reconhecíveis. Um corte não pode soar como impacto; cada evento tem função própria.
- **Dash:** curto, elegante, legível e ligado à identidade do personagem. Nunca um whoosh genérico compartilhado por todos.
- **Mixagem:** volume controlado, sem picos irritantes, sem graves que distorçam alto-falantes de celular e sem música esmagando os efeitos ou vice-versa.

O criador autoriza gastar créditos para obter qualidade. **Não economizar ao ponto de publicar áudio medíocre; não gastar sem método.** Cada geração precisa ter motivo, hipótese e avaliação. Não há quota artificial de tentativas: repita quando houver defeito audível ou identidade errada, não por capricho.

## 2. ESCOPO EXATO — NÃO EXPANDIR

### 2.1 Cinco trilhas de batalha, uma por dimensão
1. Bispo 1 — VHAZRAEL.
2. Bispo 2 — VORGAZHEK.
3. Bispo 3 — ZAR'KHAEL.
4. Bispo 4 — VÉRAXION.
5. Ganância — dimensão da Ganância.

As quatro faixas atuais dos Bispos estão em `audio/musica/mus_batalha_*.mp3`; não existe faixa da Ganância no manifesto atual. Auditar e substituir as quatro atuais se não atingirem o padrão; criar a quinta para Ganância. Não preservar faixa ruim apenas porque já custou créditos.

### 2.2 Sons de armas — somente estes seis combatentes
- Protagonista.
- Bispo 1 / VHAZRAEL.
- Bispo 2 / VORGAZHEK.
- Bispo 3 / ZAR'KHAEL.
- Bispo 4 / VÉRAXION.
- Ganância.

Antes de criar prompts, inspecionar os modelos, armas, animações, materiais, movimentos e personalidade de cada um. Não assumir que todos usam espada: o som deve corresponder à arma real que aparece no jogo (por exemplo, machado, foice ou lâminas duplas quando aplicável). Se o criador disser “sons de espada”, interpretar como sons de golpes/armas dos seis combatentes, respeitando a arma real de cada um.

Separar claramente, quando existirem no gameplay:
- movimento/corte no ar (swing/whoosh);
- contato/impacto da arma (hit/impact);
- golpe leve, pesado ou finalizador apenas quando o código realmente diferenciar esses eventos.

Não criar dezenas de eventos fictícios. Mapear os disparadores reais e cobrir os movimentos que realmente se repetem.

### 2.3 Sons de dash — somente os mesmos seis
Um design sonoro próprio para o dash do protagonista e um para cada Bispo e Ganância. Variantes suficientes para não cansar em uso repetido. Não trocar dash por som de teleporte, explosão ou impacto; são eventos diferentes.

### Fora do escopo nesta missão
Não refazer passos, pulos, aterrissagens, bloqueio, parry, dano, morte, cinzas, UI, ambientes, sons de NPCs comuns, poderes/ultimates, áudio da abertura, vozes, música de exploração ou trilhas de outras regiões. Não alterar animações, VFX, dano, hitboxes, IA ou mecânicas de combate, exceto ajustes mínimos de sincronização de evento de áudio comprovadamente necessários. Não tocar nesses sistemas por conveniência.

## 3. PESQUISA OBRIGATÓRIA ANTES DA PRODUÇÃO

Ler as referências e registrar no relatório final apenas os princípios realmente aplicados:

1. **Shadow Fight 3 — diário oficial “Music and Sounds”**: a própria equipe explica o papel da música e do som em criar vínculo emocional e dar alma ao jogo.  
   https://www.youtube.com/watch?v=gzUE7R19y5M
2. **ElevenLabs Sound Effects** — documentação oficial, prompting, duração, prompt influence, SFX v3 e API:  
   https://elevenlabs.io/docs/overview/capabilities/sound-effects  
   https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert
3. **Eleven Music** — modelo atual, composição por seções e API:  
   https://elevenlabs.io/docs/overview/capabilities/music  
   https://elevenlabs.io/docs/api-reference/music/compose  
   https://elevenlabs.io/docs/api-reference/music/create-composition-plan/
4. **Música adaptativa em jogos** — estudar os princípios de *horizontal resequencing* (trocar seção no compasso correto) e *vertical layering* (camadas sincronizadas que entram conforme a intensidade):  
   https://www.fmod.com/docs/2.03/studio/working-with-events.html  
   https://www.audiokinetic.com/en/public-library/ (pesquisar Dynamic Music / Music Switch Containers / RTPC)
5. **Repetição e fadiga auditiva** — variações reais, seleção sem repetição imediata, cooldown e randomização controlada. Não mascarar falta de variedade com pitch aleatório exagerado.

Também pesquisar referências adicionais confiáveis de sound design de jogos de ação/fantasia. Comparar como jogos de combate distinguem ataque, corte, contato, dash, telegraph e música de chefe. Shadow Fight é referência de qualidade e emoção, não para copiar áudio.

**Proibição:** não copiar, extrair ou imitar exatamente faixas, samples, gravações, melodias, personagens sonoros ou arquivos de Shadow Fight ou de qualquer outra obra. Usar somente princípios de composição, mixagem, dinâmica, ritmo, camadas, contraste e legibilidade. Toda composição e todo efeito final devem ser originais ou devidamente licenciados.


## 3.1 REFERÊNCIA MUSICAL EXTRA OBRIGATÓRIA — SHADOW FIGHT 2

O criador considera as músicas de **Shadow Fight 2** uma das principais referências de qualidade para esta missão. Portanto, além de estudar Shadow Fight 3, faça uma análise musical específica e cuidadosa da trilha sonora de **Shadow Fight 2**, especialmente as músicas de combate e de chefes.

Não basta citar o jogo ou ouvir uma faixa superficialmente. Ouça as faixas disponíveis em fontes legítimas e analise:
- como cada música cria identidade própria para cenário e chefe;
- melodias memoráveis, nostálgicas e emocionais, sem depender apenas de grandiosidade;
- uso de instrumentos tradicionais/étnicos, percussão, cordas, drones, texturas e silêncio;
- construção de tensão, expectativa, perigo e sensação de confronto;
- como o ritmo e a densidade crescem sem transformar tudo em barulho ou acelerar artificialmente;
- contraste entre trechos calmos, ameaçadores e épicos;
- frases musicais, motivos recorrentes, transições e finais/loops;
- equilíbrio entre música e efeitos de combate.

Compare também o que Shadow Fight 2 faz de diferente de Shadow Fight 3. Extraia princípios concretos para orientar as cinco trilhas desta missão e registre uma pequena matriz: princípio observado → efeito emocional → como traduzir para uma composição ORIGINAL do nosso jogo.

**Atenção:** Shadow Fight 2 é referência de direção artística e musical, não um molde para copiar. É proibido copiar melodias, arranjos reconhecíveis, gravações, stems, samples ou reconstruir faixas existentes. Não peça à IA “faça uma música igual a Shadow Fight 2” nem use nomes de faixas/personagens como atalho de imitação. Descreva os atributos musicais abstratos que foram estudados e crie composições originais, com identidade própria para VHAZRAEL, VORGAZHEK, ZAR'KHAEL, VÉRAXION e Ganância.

Esta análise deve acontecer **antes dos protótipos e antes de qualquer gasto de créditos**. A direção musical final precisa combinar o que foi aprendido com Shadow Fight 2 e 3 com a lore, os cenários e a personalidade dos chefes do nosso RPG — sem virar uma cópia de nenhum dos dois.

## 4. AUDITORIA DO PROJETO ANTES DE GERAR

Ler integralmente:
- `docs/audio/AUDIO-REAL-COMBATE-AMBIENTE.md`
- `audio/audio-manifest.json`
- `audio-banco3d.js`
- `audio3d.js`
- testes de áudio existentes;
- código de entrada/saída de cada dimensão e disparadores reais de swing, impacto e dash.

Manifesto atual registra gasto histórico de 6.274 créditos e aprovação principalmente objetiva, com escuta em aparelho pendente. Existem três cortes do protagonista, dois impactos genéricos, sons de VHAZRAEL (`vz:light`, `vz:heavy`, `vz:hit`), um dash genérico (`whoosh`) e quatro faixas de batalha dos Bispos. Esses arquivos não são prova de qualidade: ouvir e avaliar. Não usar o mesmo arquivo genérico para cobrir personagens ou eventos diferentes.

Produzir uma matriz curta e verificável:
- personagem → arma real → animações/eventos → som atual → defeito percebido → novo design proposto;
- dimensão → identidade visual/narrativa → paleta instrumental → tensão → progressão musical;
- evento → frequência de disparo → número de variantes necessário → regra anti-repetição.

Descobrir onde o áudio atual é disparado e como cada faixa é selecionada. Não criar um segundo sistema paralelo. Preservar AudioContext, buses, volumes salvos, mute, pausa, política de autoplay, carregamento preguiçoso, fallback, limite de vozes e liberação de memória.

## 5. RPG AUDIO FORGE E CRÉDITOS — USO RESPONSÁVEL

O criador possui o app próprio **RPG Audio Forge**, publicado em:
https://rpg-audio-forge--paulowebsitesde.replit.app/mobile/

Ele foi criado justamente para gerar **um único efeito por solicitação**, evitando o desperdício de quatro variações da interface original. Priorizar esse fluxo se estiver operacional. A auditoria de 18/11 registrou que o app respondia, mas a rota de sons retornava 401 sem sessão; o endpoint de sessão esperava o código do estúdio no corpo, enquanto a credencial disponível estava sendo enviada apenas como cabeçalho. Investigar a autenticação de forma segura antes de qualquer geração. Não declarar integração resolvida sem uma chamada real bem-sucedida.

A chave ElevenLabs deve permanecer em Secrets/ambiente seguro do servidor. **Nunca**:
- colocar chave, token, código do estúdio ou token de sessão no Git, nos prompts, nos logs, no browser ou em evidências;
- pedir ao criador que cole credenciais no chat;
- contornar 401, trocar de conta ou fazer tentativas repetidas para escapar de bloqueio;
- modificar o app Replit fora do escopo sem autorização.

Se o Audio Forge continuar inacessível, verificar se existe integração segura autorizada no ambiente. Se não houver, parar antes de gastar e registrar exatamente a ação manual mínima necessária. Não fingir que gerou áudio.


## 5.1 LIBERDADE DE FERRAMENTAS E FLUXO MULTIMODELO — NÃO LIMITAR A CRIATIVIDADE

O criador autoriza Claude a usar **o melhor conjunto de ferramentas disponível**, não apenas ElevenLabs. ElevenLabs é uma ferramenta importante e o RPG Audio Forge é o fluxo preferencial para SFX unitários quando funcionar, mas nenhum deles é uma obrigação exclusiva nem um teto de qualidade.

Claude pode pesquisar, comparar, combinar e encadear, conforme disponibilidade e benefício real:
- ElevenLabs Music e Sound Effects;
- outros geradores profissionais de música e efeitos sonoros (por exemplo, modelos/serviços equivalentes a Stable Audio, Suno ou Udio, se estiverem acessíveis e seus termos permitirem o uso pretendido);
- bibliotecas de áudio comerciais ou gratuitas com licença compatível;
- ferramentas de edição, síntese, restauração, separação de stems, equalização, dinâmica, espacialização e masterização;
- DAWs e ferramentas técnicas como Reaper, Audacity, Ardour, FMOD ou Wwise, quando disponíveis e adequadas;
- scripts e ferramentas locais/open-source para análise, conversão, edição, normalização técnica e testes.

Não se limitar aos exemplos acima. Pesquisar opções atuais e escolher com critério. Pode usar uma ferramenta para gerar a composição, outra para criar camadas/foley e outra para edição/mixagem, desde que o resultado final seja coeso, original, tecnicamente correto e legalmente utilizável no jogo.

**Autonomia para decidir:** Claude pode escolher modelos, serviços, pipelines, técnicas, formatos, ferramentas e combinações melhores sem pedir autorização a cada escolha técnica. Não deve ficar preso ao fluxo ElevenLabs se outra solução entregar qualidade claramente superior. Se uma ferramenta estiver indisponível, procurar alternativa em vez de desistir imediatamente.

**Limites que continuam obrigatórios:** não expor credenciais; não violar licenças/termos; não copiar músicas protegidas; não ultrapassar o saldo/orçamento confirmado; não fazer compras, assinar serviços ou criar custos externos sem autorização explícita; não publicar nem substituir assets finais antes da aprovação prevista nesta missão. A autorização para usar ferramentas não é autorização para assumir cobranças ilimitadas.

Antes de adotar uma ferramenta alternativa, verificar qualidade, direitos de uso comercial, atribuição exigida, restrições de distribuição, formato/exportação, custo real e possibilidade de manter os arquivos no repositório. Registrar a origem/licença de cada asset final. Se a licença for incerta, não usar no jogo.

**Combinação criativa é bem-vinda:** não tratar cada áudio como uma geração indivisível. Pode construir uma identidade sonora em camadas — gravação/foley original, síntese, textura, impacto, cauda, ambiência e processamento — ou combinar stems de fontes diferentes. Porém, não empilhar camadas só para parecer complexo; cada camada precisa ter função audível e melhorar o resultado.

**Sem travas artificiais de execução:** Claude pode paralelizar pesquisa, análise de assets, testes e tarefas independentes, e pode usar múltiplas ferramentas no mesmo pipeline. Para geração paga, planejar lotes pequenos e controlados, confirmar custos antes, acompanhar o consumo e interromper se o saldo/retorno ficar anormal. A exigência de avaliação e aprovação dos protótipos permanece para evitar gastar grande parte dos créditos na direção errada.

### Regras de custo
- Consultar o saldo atual e a modalidade/plano antes da primeira geração, usando endpoint oficial e credencial segura, se disponível.
- O histórico do manifesto registrou custos antigos muito baixos por SFX e 6.274 créditos gastos no total; **não usar tarifas antigas como orçamento atual**.
- A documentação atual do Sound Effects API indica `eleven_text_to_sound_v3` e informa 40 créditos/segundo quando `duration_seconds` é especificado; o endpoint atual aceita duração de 0,5 a 30 s e o modelo deve ser explicitado. A cobrança real deve ser confirmada pelo cabeçalho `Character-Cost` e pelo saldo, nunca presumida.  
  https://elevenlabs.io/docs/overview/capabilities/sound-effects  
  https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert
- Para Music, consultar a documentação atual e medir o saldo antes/depois de cada faixa ou lote autorizado. O modelo `music_v1` está em descontinuação; avaliar `music_v2_5` como candidato atual. A criação de plano de composição tem endpoint próprio; confirmar na documentação o que é cobrado.
- Não existe proibição artificial de paralelismo ou de combinar ferramentas. Claude pode executar pequenos lotes ou fluxos paralelos quando isso acelerar a produção sem prejudicar a avaliação e quando o custo total estiver calculado e dentro do orçamento verificado. Nunca fazer lote cego, fan-out indiscriminado ou gerar variações inúteis.
- Antes de cada chamada, registrar: objetivo, prompt, modelo, duração planejada/automática, custo estimado com base na tarifa atual e saldo consultado.
- Depois de cada chamada, registrar custo real do header/resposta, duração, identificador da geração e saldo se disponível.
- Não fixar duração longa por hábito. Para SFX, preferir duração automática quando adequada; se precisar duração explícita, justificar e estimar custo. Para música, definir comprimento suficiente para uma luta real, sem criar minutos inúteis.
- Não gastar créditos em prompts vagos, testes sem hipótese, re-gerações cosméticas ou assets que não tenham um evento real no código.
- Não economizar ao extremo: se uma geração tiver identidade errada, clipping, artefato, repetição ruim ou não funcionar no contexto, descartá-la e refazer com diagnóstico concreto. Qualidade vem antes de preservar créditos já gastos.
- Nunca apagar o original antes da aprovação do substituto.

## 6. DIREÇÃO MUSICAL — ÉPICA, TENSIONADA E COM ESCALADA

Criar cinco identidades distintas; não apenas trocar instrumentos em um mesmo prompt. Para cada dimensão, estudar lore, arquitetura, paleta, personalidade do Bispo/Ganância, arma, fase e atmosfera.

O objetivo é uma trilha memorável, sombria e heroica, com tensão crescente. A sensação de aceleração deve vir de arranjo e ritmo — subdivisões progressivas, ostinatos mais densos, percussão entrando, cordas em movimento, harmonia/timbres se abrindo — sem aumentar BPM de modo descontrolado ou virar uma parede sonora.

**Estratégia adaptativa obrigatória:** investigar a arquitetura atual e implementar a solução mais robusta e econômica:
- idealmente, música com estados de intensidade (entrada/duelo/escalada/clímax) e transições em limites musicais/compassos, com crossfades limpos;
- considerar *horizontal resequencing* e/ou *vertical layering* sincronizado;
- não fazer fade aleatório no meio de uma nota, não reiniciar a música a cada golpe e não trocar de seção fora do tempo;
- não gerar camadas adicionais se uma composição por seções puder fornecer o mesmo resultado com qualidade e custo menores;
- se o runtime não suportar transição adaptativa com segurança, criar uma faixa completa por chefe com progressão musical interna clara, e registrar a limitação em vez de implementar um sistema frágil.

A música deve responder à luta: começo já interessante e tenso; pressão cresce quando o combate se intensifica; clímax tem impacto emocional; depois respira e permite loop/transição. Evitar intro longa vazia, loop óbvio, final abrupto, silêncio, melodias genéricas de trailer e excesso de brass/choir. Instrumental, sem letra e sem voz artificial.

A trilha deve permanecer audível e emocional sem competir com armas, dash, alertas e impactos. Ajustar por bus, não normalizar tudo ao mesmo volume.

## 7. DESIGN DE ARMAS E DASH — IDENTIDADE INDIVIDUAL

Para cada um dos seis combatentes:
- ouvir os sons atuais em contexto;
- ler arma, materiais, massa aparente, estilo de combate, velocidade, animação e efeitos visuais;
- desenhar uma paleta sonora específica e explicar internamente por que ela combina;
- gerar separadamente corte no ar, contato/impacto e dash quando esses eventos existem;
- não reutilizar o mesmo arquivo para swing, hit e dash;
- não usar o mesmo som para todos os personagens;
- não fazer todo som “fantasia sombria” com o mesmo whoosh, grave e brilho.

O protagonista precisa ter assinatura própria, coerente com sua espada e identidade misteriosa. Cada Bispo deve soar distinto conforme arma, postura, personalidade e dimensão. Ganância precisa de assinatura própria e reconhecível, adequada às suas lâminas/foices e presença ameaçadora.

### Anti-repetição
- Mapear a frequência real de cada evento.
- Para ações muito frequentes, produzir um conjunto suficiente de variações realmente diferentes (preferencialmente 3 ou mais por família frequente, se a avaliação justificar); para eventos raros, não criar variações desnecessárias.
- Não repetir a última variante e, se possível, evitar as últimas 2–3 reproduções.
- Aplicar cooldown/limite por evento e personagem para evitar metralhar o mesmo som.
- Variação de pitch pequena e controlada; não usar pitch para transformar um único arquivo em falsa variedade.
- Evitar sobreposição de várias camadas iguais; limitar vozes e respeitar prioridades.
- Um golpe que não conecta não deve tocar som de impacto; sincronizar swing e hit com os frames/eventos reais.

## 8. MIXAGEM E QUALIDADE TÉCNICA

- Preservar os controles separados de música e efeitos e os volumes salvos pelo jogador.
- Estabelecer headroom; evitar clipping e picos agudos dolorosos. Medir peak/true peak, RMS/LUFS quando aplicável, duração, silêncio inicial/final, DC offset, clipping e caudas.
- Usar compressão/limitação suave apenas quando necessária; não esmagar transientes nem destruir dinâmica.
- Ajustar níveis relativos no jogo com música, múltiplos golpes, dash e VFX simultâneos; testar alto-falante de celular e fones.
- Usar ducking discreto da música apenas para eventos realmente importantes, se necessário; não abaixar a trilha a cada golpe normal.
- Sons de armas/dash devem ter distância, panorama e atenuação coerentes com a posição do combatente, sem quebrar o áudio em celular.
- Evitar subgrave excessivo e agudos estridentes. O som deve continuar agradável depois de muitos minutos.
- Não aumentar o volume geral para mascarar áudio fraco.

## 9. PRODUÇÃO, APROVAÇÃO E PUBLICAÇÃO

Trabalhar por etapas:

**A. Pesquisa e auditoria** — sem geração: mapear eventos, identidades, assets atuais, sistema, referências, custo atual e estratégia adaptativa.

**B. Protótipos controlados** — gerar poucos exemplos representativos, começando por um exemplo musical e um conjunto pequeno de SFX que cubra estilos contrastantes. O fluxo de RPG Audio Forge deve continuar gerando um efeito por solicitação para evitar as quatro variações indesejadas; isso não impede usar outros serviços, ferramentas ou pequenos lotes em outros fluxos quando houver justificativa técnica e orçamento. Ouvir de verdade cada arquivo; comparar com o áudio atual e verificar identidade, qualidade, repetição e mixagem. Não afirmar escuta se só houve análise de waveform.

**C. Aprovação do padrão** — disponibilizar os protótipos em um local acessível no PR/preview, com nomes, contexto e custo. O criador precisa poder ouvir e aprovar a direção antes de gastar a maior parte dos créditos e antes de substituir assets em produção. Se o ambiente não permitir ouvir/validar, marcar como pendente e pedir a ação mínima; não inventar aprovação.

**D. Produção final** — depois da aprovação da direção, gerar os demais assets usando o fluxo mais eficiente e de maior qualidade. Pode combinar ferramentas e processar pequenos lotes quando fizer sentido, sempre registrando custos e validando cada asset antes de integrá-lo. O criador autorizou gasto com qualidade, mas não autorizou gasto sem controle.

**E. QA in-game** — testar cada dimensão isoladamente, depois combate com música + SFX simultâneos. Verificar:
- só a faixa da dimensão atual toca;
- música não duplica com procedural;
- fade-in/out e transições não reiniciam ou cortam no meio do compasso;
- eventos correspondem aos personagens certos;
- swing, impacto e dash não se confundem;
- sem repetição irritante durante sequência prolongada;
- volumes equilibrados em celular e PC;
- pause, mute, visibilidade, autoplay, troca de dimensão e retorno continuam corretos;
- sem downloads desnecessários nem carregar cinco faixas de música simultaneamente em memória.

**F. Evidências** — guardar arquivos finais, manifest, prompts, modelos, IDs, custo real, métricas de áudio, screenshots/logs e capturas de reprodução. Para qualidade subjetiva, incluir links de audição dos protótipos e indicar o que foi realmente ouvido. Teste Chromium/SwiftShader não é teste em Android físico; declarar separadamente.

## 10. INTEGRAÇÃO E PRESERVAÇÃO

- Atualizar `audio/audio-manifest.json` com IDs, arquivos, eventos, prompts, modelo, duração, custos reais, hash, níveis, licença/termos e status de aprovação.
- Não deixar referências quebradas nem assets órfãos. Remover da publicação somente os assets substituídos e aprovados; manter histórico/backup em evidências se necessário.
- Manter compatibilidade com `audio-banco3d.js` e `audio3d.js`; não criar sistema duplicado.
- Preservar todos os sons fora do escopo.
- Não expor chaves, tokens ou segredos em commits, logs, testes ou evidências.
- Se houver alteração real de código/áudio publicado, atualizar `build-info.js` para Mod 378 de forma coerente. Não incrementar por documentação isolada.
- Criar testes para o roteamento de eventos, exclusividade das músicas por dimensão, fallback, variações, anti-repetição, limites de vozes, volume/mute/pause e transições.
- Fazer QA real de reprodução. Testes estáticos não provam que o som é bom.

## 11. CRITÉRIOS DE ACEITAÇÃO E AUTORIZAÇÃO CONDICIONAL DE MERGE

O criador autorizou Claude a fazer o merge **sem pedir uma segunda autorização** quando a missão estiver realmente concluída e todos os critérios abaixo forem verificados. Essa autorização é condicional: não significa fazer merge do briefing, de protótipos incompletos ou de um trabalho apenas parcialmente testado.

A missão só pode ser considerada pronta quando:
1. Os cinco ambientes de batalha têm identidades musicais distintas, memoráveis e apropriadas.
2. A trilha cresce em tensão/energia de modo musical e perceptível, com transições corretas; ou a limitação técnica e a alternativa implementada estão claramente documentadas.
3. Os sons de arma e dash dos seis combatentes são distintos, coerentes com modelos/armas/animações e não soam genéricos.
4. Swing, impacto e dash têm funções sonoras separadas e estão ligados aos eventos reais corretos.
5. Variações/cooldowns impedem repetição irritante em combate prolongado.
6. Mixagem equilibrada, sem clipping, volume excessivo, agudos dolorosos ou mascaramento.
7. Manifesto, origem/licenças, prompts, modelos e custos reais estão completos; nenhum segredo foi exposto.
8. Testes automatizados, verificações de integração e QA in-game aplicáveis passaram, com limitações honestamente declaradas.
9. Claude ouviu de fato os arquivos finais em contexto e avaliou criticamente a qualidade subjetiva. Se não puder reproduzir/ouvir os arquivos, não pode afirmar que estão bons nem usar a autorização de merge.
10. Não há áudio placeholder, genérico, repetido entre personagens/eventos sem justificativa, assets quebrados, erros de console ou regressões fora do escopo.

**Regra de decisão:** se todos os critérios forem atendidos, os checks relevantes estiverem verdes, o PR contiver evidências suficientes e Claude confirmar que ouviu e que o resultado não está genérico, ele deve concluir o PR e fazer merge em `main`, sem esperar aprovação adicional do criador. Se qualquer critério falhar ou não puder ser verificado, não fazer merge: corrigir o problema ou deixar o PR aberto com uma única nota curta e objetiva explicando o bloqueio.

Não fazer merge de documentação isolada como se fosse a implementação da Mod 378. Não excluir os arquivos antigos antes de confirmar que os substitutos estão integrados e funcionando.

## 12. ECONOMIA DE TOKENS — REGRA ABSOLUTA PARA CLAUDE

O criador não quer gastar tokens lendo narrativas de progresso ou conclusões enormes.

- Não enviar mensagens de progresso, planos, raciocínio, relatórios, listas de arquivos, resumos ou conclusões no chat.
- Não narrar cada etapa nem repetir requisitos.
- Trabalhar diretamente no repositório e registrar nele somente informações essenciais, concisas e verificáveis.
- Não produzir documentação redundante. Um relatório final enxuto, manifesto e evidências são suficientes.
- Não despejar centenas de linhas de texto em comentários de PR.
- Não fazer perguntas cuja resposta já esteja neste briefing ou no repositório.
- Se algo bloquear a geração ou exigir ação do criador, registrar uma única nota curta no PR com a ação exata necessária; não gastar tokens repetindo o contexto.
- Ao concluir, não enviar resumo no chat. Se a plataforma exigir resposta, limitar a uma única linha com o link do PR e o estado. Nenhuma conclusão longa.

**Inicie pela pesquisa e auditoria. Não gere áudio, não consuma créditos e não substitua arquivos até cumprir as etapas de custo, autenticação e protótipo/aprovação acima.**
