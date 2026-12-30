# O que foi combinado com o criador (memória de trabalho)

> **Regra para qualquer IA ou sessão:** leia este arquivo e a [BIBLIA.md](BIBLIA.md) inteiros **antes de começar** e
> **de novo** sempre que: a conversa for resumida, você não lembrar de um detalhe, ou for decidir algo sobre história,
> mapa, chefe ou NPC. Se o criador combinar algo novo, anote aqui na hora, com a data.

## Como trabalhar com o criador
- Falar **só em português**. Nada de inglês nas respostas.
- **Silêncio extremo:** não narrar o trabalho e não mandar resumo no fim. Falar só quando for realmente necessário
  (pergunta que muda o rumo, bloqueio, ou algo arriscado ou muito grande).
- Antes de algo **arriscado ou muito grande**, perguntar primeiro.
- **Pesquisar bastante** antes de decidir (referências de jogos, de arte, de design de fase).
- Ser honesto e não bajular. Se discordar, dizer por quê.
- Nunca dizer que testou o que não testou.
- Após mudança de código: subir o marcador da Mod em `build-info.js` e dar link de teste para celular.
- Não reescrever o histórico do git nem fazer force push na main sem o criador confirmar com todas as letras.
- 10/12/2026: o criador **confirmou** a limpeza do histórico (~200 MB de imagens antigas). Ele tem uma cópia salva do
  projeto ("Jogo backup", de ~1 semana antes). Antes de reescrever: mesclar o que prestar das PRs dos agentes e fechar o resto.
- 10/12/2026: "não deixe trabalho para os outros": corrigir também os erros que já existiam (checks vermelhos antigos).

## História (aprovado)
- **29/12/2026: história nova aprovada** ("pode sim, só cuidado pra não deixar nada confuso"). Está na [BIBLIA.md](BIBLIA.md) (v3) e substitui a v2. Entra no jogo um ato por rodada; o Ato I já mudou (Mod 498).
- Salvar a irmã, dívida do pão, sino, badalo e poemas **saíram de vez**. A Lira é uma menina da vila, não é irmã.
- Do roteiro antigo ficam **só os nomes**: VHAZRAEL, VORGAZHEK, ZARKHAEL, VÉRAXION (Bispos) e Aethraziel (anjo).
  O PDF antigo (`docs/GALAXIA-1-ROTEIRO-INTEGRAL-E-DIRECAO.pdf`) **não é mais** a fonte da verdade.
- O jogo é sobre os **7 pecados capitais**: 7 galáxias, um pecado cada, com destruição real e em escala.
- Os 7 atos da Galáxia 1 estão mantidos (o criador gostou).
- **Nada genérico:** pode apagar falas e eventos genéricos de qualquer ato.
- **Nenhum mapa vazio:** toda área precisa de objetivo, missão ou evento.

## Decisões já tomadas
- 09/12/2026: a Galáxia 3 passou de "Avareza" para **Preguiça** (Mod 406, PR #746). A Avareza repetia a Ganância.
- 09/12/2026: a faixa vermelha (abismo) do chão de Cinzária foi removida (Mod 405).
- 09/12/2026: arte do menu. O planeta da Preguiça tem que ficar **no mesmo nível ou acima** dos outros planetas pintados
  de `assets/ui/menu/cinematic/worlds-hero.webp` (gerados com ferramenta de imagem, veja o README daquela pasta).
  Feito no Mod 409: imagem gerada pelo criador no ChatGPT (bicho-preguiça dormindo sobre o planeta) entrou no atlas.

## Ato I: o que o criador pediu
- Verificar **cada canto** do Ato I, usando também as fotos dos agentes de QA.
- Corrigir colisão errada e qualquer coisa que trave ou deixe lento.
- **Trocar as montanhas feias** do Ato I por relevo de verdade.
- Pode aumentar ou diminuir o mapa.
- O plano de construção está na seção 5 da [BIBLIA.md](BIBLIA.md).

## Progresso do Ato I
(Atualizar a cada passo concluído, com a Mod e o PR.)
- [x] Auditoria do Ato I (Mods 413–415): colisão de todas as trilhas do Ato I medida ponto a ponto. Corrigido: a mureta do Mirante fechava a Subida e a Borda; o Caminho do Vau terminava dentro de uma casa. Mirante ganhou o Posto dos Cobradores (luneta + tábua de giz, +5 moedas). Rastros da Lira, pedidos e abrigos: todos alcançáveis. Desempenho medido em 11 áreas (vila, ponte, gaiola, esgoto, remanso, círculo, mirante, reservas, abrigos, fronteira, prado): 100–330 chamadas de desenho e até 700 mil triângulos no gráfico baixo, sem área fora da curva. Mod 415: morros entre a mina e o esgoto ganharam objetivo — Mineiro da trilha (aparece depois da mina) pede "O Santo do Pau Oco": santo de madeira oco do oratório do morro leste, onde o ouro era escondido "no tempo do quinto"; dois Cobradores reviram o nicho (luta), o santo fica no nicho depois, a entrega é rastro da Lira ("a menina gritava irmão e olhava pra trás"). Testado no navegador do aceite à entrega.
- [x] Montanhas: bolha cinza do esgoto virou afloramento de rocha musgosa (Mod 408). Serras distantes já são relevo com neblina; mata esconde os maciços da fronteira.
- [x] Falas e cenas do ato inteiro reescritas (Mod 407): prólogo no escuro, despertar, Marco do Dízimo, Téo, mata,
      mina, celeiro, Guardião e Mira, VHAZRAEL, fim. Bento vira estátua de ouro. Detalhes na BIBLIA ("Ato I como foi construído").
- [x] Prólogo jogável (Mod 412): Rua da Entrada à noite, o chefe arrasta a Lira para a saída, luta real contra 3 Cobradores (vida não zera, limite de 95 s), "Corre, Lira!", golpe pelas costas, escuro e o céu começa com "…Irmão?". Bandido do Ato I agora se chama COBRADOR DO BISPO.
- [x] Pedidos dos moradores (Mod 411): moradora do balde (água sem dono no Remanso), carregador (trigo do Edrik na Reserva Oeste, para a Nyra não herdar a dívida), morador da praça (nome do Edrik na laje do Círculo, onde já está o nome do herói). "!" dourado sobre quem pede. Maren (frutas) mantém o pingente do neto.
- [x] Rastros da Lira (Mod 410): fita, casca de pão, boneca, sapato e desenho a carvão com seta pro oeste, +2 moedas cada
- 10/12 (Mod 416): agentes e robôs revistos. A1–A5 pararam de entregar em 02/12; 24 das 25 PRs eram só QA/relatório. Novo contrato `docs/equipe-5-agentes/00-CONTRATO-ATUAL.md` (Bíblia como fonte, entrega = mudança no jogo, como testar com `SevenSinsDebug3D`, filas reais por agente). CI nova roda a suíte inteira em toda PR; vigia diário percorre todos os pontos/abrigos e só avisa com problema; robôs de 5/15 min viraram diários; triagem de PR consertada. O vigia achou árvore no centro do Abrigo da Fronteira (corrigido).

## Atos longe um do outro (pedido de 10/12/2026)
- O criador pediu: atos IV, V e VI **muito longe** do Ato I, com uma **jornada** até cada um (expectativa, mistério, emoção),
  e "sempre pesquise bem, nada genérico sem profundidade".
- [x] Ato IV (Mod 417): a torre saiu da floresta de Eldória. Agora fica no fim da **Estrada das Cartas** (~1,7 km ao sul de
      Invernália). Detalhes e pesquisa na BIBLIA ("Ato IV como foi construído").
- [x] Ato V (Mod 418): o Coliseu saiu de perto de Eldória. Agora fica no fim da **Via dos Contratados** (~1,5 km ao sul
      da praça da torre). Seis contratados com nome, a sombra do herói, o prêmio recusado e a página que a Mira rouba.
      Detalhes e pesquisa na BIBLIA ("Ato V como foi construído").
- [x] Ato VI (Mod 419): a viagem rápida até o deserto saiu. Do portão leste do Coliseu caído o herói desce a pé, com a
      Mira, o **Rio Vendido** (~1 km) e entra no deserto pelo **gassi**. Detalhes e pesquisa na BIBLIA ("Ato VI · a
      travessia").
- [x] Ato VI · cenas do deserto profundo (Mod 420): reescritas pela BIBLIA. Os pactos dos Bispos na esfera, a Mira paga a
      página do herói, os Bispos soltam o pacto, a memória da noite da cobrança, o ouro na marca e "Um de sete". Saíram a
      Pessoa Misteriosa, a Sandra, a Inveja e o portal para o próximo mundo. Detalhes na BIBLIA ("Ato VI · as cenas do deserto").
- [x] Ato II · A Brasa (Mod 421): a estrada até Cinzária e as cenas do vulcão refeitas pela BIBLIA. Saíram os bandidos
      da cidade, a Mira armada, a Purificação, o Anjo-Guia, a sombra de VÉRAXION e o buraco negro. Entraram as cruzes, a
      família da cadeira de arruar, a forja dos sinos (memória da Lira), o Anselmo, os de cinza nas portas, a Socorro, o
      Tito e o sino que toca no fim e enterra a cidade. Detalhes e pesquisa na BIBLIA ("Ato II como foi construído").
- [x] Ato III · O Gelo (Mod 422): o caminho das pétalas, a Escada do Sol e a Invernália Baixa refeitos pela BIBLIA. Saíram
      a guilhotina, a luta contra o Anjo e as falas antigas. Entraram a Mira e o Leif, os romeiros, a galeria das cerejeiras,
      a Pedra da Peste, o corte do gelo, a noite do vigia, a pergunta do ato na muralha ("Fui eu."), o molde da Lira, a
      Sunniva e as luvas, o espelho do vigia e o amanhecer na escada. Detalhes e pesquisa na BIBLIA ("Ato III como foi construído").
- [x] Ato VII · O Que Fica (Mod 423): a volta a Eldória (o ouro saiu de todo mundo, o Bento enterrado), a Lira com medo
      da marca, o rastro de ouro até o Marco do Dízimo e o prado. A pedido do criador o ato ganhou um chefe: o **dragão do
      Tripo** é o **Gaspar**, o Cobrador do Dízimo, que engoliu o selo do VHAZRAEL. Voo e poderes próprios de ouro (sopro
      que vira poça e prende, rasante, asa, núcleo que bebe as poças). O herói recusa o ouro ("Fica na terra.") e a Lira
      guarda a metade maior do pão. O fim do Ato VII libera a Galáxia 2. Detalhes e pesquisa na BIBLIA ("Ato VII").

## Batalhas dos Bispos e da Ganância (pedido de 12/12/2026, Mod 424)
- [x] IA mais agressiva para VHAZRAEL, VORGAZHEK, ZAR'KHAEL, VÉRAXION e Ganância: um **diretor de batalha** comum
      (`boss-director3d.js`) por cima do cérebro de cada um. Dash em sequência: persegue com dashes quando o herói recua e
      recua com dash quando ele avança. Cordas de 4–5 golpes colados e ritmo de corte → recuo → poder → volta → corte.
      Nada de "2 golpes e recua" nem de ficar parado depois de uma habilidade. O escudo volta em sequência quando o herói
      ataca ou usa poderes demais.
- [x] **Regra nova do dash:** o piso antigo de 0,5–0,6 s entre dashes dos Bispos (regra de 20/11) foi trocado pelo pedido
      de spam. O diretor deixa no mínimo 0,2 s entre o começo de um dash e o do próximo. Os testes de cada espécie
      continuam medindo o cérebro próprio (com o diretor desligado).
- [x] **Os poderes autorais dos Bispos voltaram.** O "treino dos Bispos" de 19/11 (`BISHOP_DUEL_ONLY`) era só
      temporário. Agora a luta da esquadra usa os poderes originais do criador pelo diretor, com as ultimates nos limiares
      de vida:
      - VORGAZHEK: Vórtices do Pacto Escarlate, Domínio das Lâminas Endividadas, Eclipse da Dívida e O Juízo da Espada
        Cósmica.
      - ZAR'KHAEL: Hidra do Juízo, Chamas Negras, Sentença Omnidirecional e Os Seis Selos.
      - VÉRAXION: Quatro Sentenças do Abismo, Quatro Vórtices do Juízo Azul e A Queda do Devorador Lunar.
      Junto deles seguem as técnicas da esquadra: VHAZRAEL (espinhos, bombardeio, Trono), ZAR'KHAEL (espiral), VÉRAXION
      (arremesso, florescer) e Ganância (foices, lança, portais, vórtice, selos, sóis). O VORGAZHEK também ficou com a
      Lâmina Crescente nova (o criador mandou manter) e a Maré. Escudos com pele própria: foice, lua e ouro.
      **Nunca dizer que um Bispo "não tem poderes"**: o kit vazio da esquadra era só o treino temporário.
- [x] VFX: as asas do Trono não aparecem mais cinzas e translúcidas. Surgem por dissolve com borda carmim e ficam
      opacas, negro-violeta. A Lâmina Crescente é uma lâmina nítida com contorno escuro, sem fumaça.
## CI enxuto (pedido de 12/12/2026)
O criador aprovou cortar a espera e as falhas falsas do CI (antes eram ~36 checks por PR, mais de 1 hora, muitos
estourando o tempo só porque o navegador do GitHub roda o jogo a 1–8 FPS sem placa de vídeo).
- **Sempre, em toda PR:** a suíte inteira (`node --test tests/*.test.mjs *.test.mjs`) e uma única fumaça de boot no
  navegador (`tools/visual-lab/smoke-boot.cjs`: o jogo abre e o combate fica pronto sem erro de página, shader ou asset).
  As duas ficam em `testes-completos.yml`.
- **Só quando a PR mexe nos arquivos daquela área:** os QAs pesados de navegador (combate, Bispos, Eldória, água,
  floresta etc.). Mexer só no `mundo-3d-prototype.js` ou `.html` **não** dispara mais todos eles.
- **Uma vez por dia na main e à mão:** `qa-diario.yml` dispara os pesados às 08:47 UTC e junta as falhas da véspera
  numa única issue "[qa diário] falhas". Desempenho e capturas visuais não bloqueiam mais o merge.
- Teste que guarda essa regra: `tests/ci-enxuto.test.mjs`.
## Devorador Lunar igual à referência a nanquim (pedido de 12/12/2026)
O criador rejeitou o bicho de tentáculos ("não tem boca, não tem olho, o chifre tá pequeno, o tamanho tá pequeno") e
mandou de novo a referência a nanquim: **essa é a referência que vale** para o Devorador da ultimate A Queda do Devorador
Lunar (VÉRAXION).
- [x] Quadrúpede de pernas longas e finas, dorso curvado, cabeça baixa com focinho pontudo e mandíbula de agulhas, olhos
      pequenos acesos, dois chifres enormes em meia-lua quase fechando um círculo, com uma pequena lua de anel entre as pontas, cauda
      longa enrolada. Gravura violeta/rosa.
- [x] Modelo: a referência foi limpa no Meshy (image-to-image) e virou geometria (image-to-3d, sem textura); preparado
      por `tools/glb/bake-devorador-lunar.mjs` → `DevoradorLunarMeshy.glb`. Gasto total no Devorador: 49 das 100 moedas
      autorizadas. Tripo não foi usado.
- [x] Animação procedural em `veraxion-lunar-devorador3d.js` (sem rig pago): respira, acena a cabeça, balança a cauda;
      na carga ergue o peito e a cabeça e escancara a boca com a goela acesa; no arremesso estoca a cabeça.
- [x] Tamanho em cena ~47 m (antes o rascunho ficava pequeno).
- [x] A trava do CI que barrava mudanças no Devorador (`PROTECTED_FILE_CHANGED` do Agente V5) foi retirada a pedido do
      criador (12/12/2026).

## Sandra/Mira com o modelo Meshy do criador (pedido de 15/12/2026, Mod 426)
O criador disse que os dois modelos antigos estavam errados — a Misteriosa encapuzada (`Misteriosa-rig.glb`) e a Sandra
feita a código no Blender (`Sandra-rig.glb`) — e mandou trocá-los pelo modelo que ele fez no Meshy: a mulher gótica de
cabelo vermelho comprido, coroa escura e vestido preto e vermelho (tarefa Meshy 01a1c87d).
- [x] Os dois modelos antigos saíram do jogo e do repositório (com `sandra-materials.js`, `sandra-test.html` e os
      scripts do Blender só da Sandra). A Mira de todos os atos (Ato I ao VI) e o vulto do planeta da Luxúria no menu usam
      `Sandra-meshy.glb`.
- [x] Rig e clipes feitos no próprio Meshy (rig 5 + 7 animações × 3 = 26 moedas): parada, andar, correr, ataque, combo
      triplo, magia, esquiva, levar golpe e morte. Montados por `tools/glb/bake-sandra-meshy.mjs` num GLB só (~4 MB,
      texturas JPEG para celular, ossos com os nomes humanoides que o jogo já usa). Tripo não foi usado.
- [x] Movimento fluido: cabelo, saia e mangas balançam (`sandra-meshy3d.js`) — ficam para trás quando ela corre ou golpeia,
      voltam com uma mola suave quando ela para, ondulam com um vento leve e nunca atravessam o chão; corpo, rosto e pernas
      não se deformam.
- [x] Os golpes emprestados do kit de animação (chute, voadora, selo) continuam valendo na luta do esgoto do Ato I.
- Scripts antigos do Blender que ainda citam `Misteriosa-rig.glb` (corrida/Anjo/moradores) são históricos: o arquivo não
  existe mais e eles não fazem parte do jogo.

## Passagem para o PC e fechamento da Galáxia 1 (pedido de 16/12/2026)
- [x] `docs/PASSAGEM-PC.md` (e `CLAUDE.md` na raiz apontando para ele) guarda o contexto para o Claude que vai trabalhar
      no computador do criador, com Blender.
- O Claude é **colaborador e amigo** do criador: um ajuda o outro, fala com franqueza, opina quando enxerga caminho melhor.
- **Sempre pesquisar referências antes de fazer.** Nada de qualidade ruim nem genérico: a régua é **Genshin Impact,
  Arknights: Endfield** e jogos desse nível — igual ou superior.
- O prompt grande de falhas da Galáxia 1 vira uma fila numerada (`docs/galaxia1/FILA.md`) e é feito **um item por vez**
  (PR, teste, QA, merge, link), nunca tudo de uma vez.

## Prompt semifinal (17/12/2026)
- A fila está em [`docs/galaxia1/FILA.md`](../galaxia1/FILA.md), com o texto literal do criador em cada item.
- **Meshy: até 300 moedas no total deste ciclo**, gastando o mínimo: reaproveitar antes, um modelo por objeto, NPCs a
  partir de 3 bases (homem, mulher, criança) com variações. Animações do Meshy ou Blender. Passar disso → pedir.
- O criador liberou remodelar a história inteira ("pode fazer tudo que você quiser. Só eu quero uma história melhor, sem
  exagerada"). Mesmo assim: proposta curta por ato antes de reescrever (mudança profunda).
- Chefes: vida muito grande; poderes ficam mais frequentes conforme a vida cai; **ultimate só abaixo de 50% e no máximo 2
  vezes por luta**. Câmera nunca sai do herói em poder comum (só na ultimate).
- Sem primeira pessoa. Sem casaco e sem penalidade de frio em Invernália. Dash no **Q** (avisar se houver tecla melhor).
- Missão de seguir NPC: o NPC já espera no destino; o jogador vai pela bússola.
- Loja fora de Eldória, num lugar próprio, com a mulher de cabelo vermelho (Mira) como recepcionista.
- Merge autorizado quando estiver concluído, testado e verde. Jogar o jogo de verdade antes de dizer que está pronto.
- No fim do ciclo: relatório honesto de 13 pontos e se o jogo está pronto para lançar.
- **19/12/2026 · falas (N1):** permissão total para refazer o roteiro onde a fala for sem sentido ou exagerada. Falas mais
  longas nas cenas importantes. Todo passo da missão diz **o que fazer e por quê**. Nenhum pedido genérico. Pesquisar
  histórias de outros jogos e psicologia antes. Não trocar o nome dos Bispos.
- **22/12/2026 · espadas da loja (Mod 467):** Dívida de Sangue (caveira), Asa da Noite (gótica), Presa do Dragão (dragões) e Espada do Sol,
  iguais às referências. Cada uma com golpes, rito, efeitos e som próprios, nada repetido. Os ids antigos (`aurora`, `vigilia`, `quantum`,
  `celeste`) continuam no código para o salvamento de quem já comprou.
- **22/12/2026 · voo (Mod 469):** as asas voltam no começo do Ato V e liberam o voo (pulo três vezes). Voo longo gasta mana. Com inimigo por
  perto as asas não abrem, para não estragar a luta. Asas sempre as de penas em 3D, nunca a chapa antiga.
- **22/12/2026 · loja (Mod 470):** o Relicário, capela na mata fora de Eldória. Atende a Mira; quando ela não pode (Atos IV e V, e depois
  da Ganância), atende a Socorro de Cinzária. Antes da gaiola do Ato I o balcão está vazio, com um bilhete.
- **22/12/2026 · gastos:** Meshy e Tripo sem crédito, não usar. ElevenLabs liberado só para o necessário.
- **24/12/2026 · segurança (Mod 474):** o jogo vai para a web e a segurança é no nível máximo, em camadas, não só escondendo dado. O servidor
  confere tudo antes de aceitar; modo de administrador só com a conta do criador. Como funciona: `docs/SEGURANCA-CONTAS.md`.
- **24/12/2026 · som (Mod 471):** nada genérico, repetitivo, cansativo ou estourado. Estudar antes: Gravity Falls, Memory Reboot e a trilha do
  Shadow Fight 2. São referência de clima; nenhuma melodia é copiada.
- **25/12/2026 · tela inicial e conta (Mod 475):** o jogo abre numa tela inicial em 3D, bonita e com a cara do jogo, que muda com o progresso. Nada de
  modelo 3D feito em código: só o que já existe. Entrada com Google, Facebook, Discord, e-mail ou sem conta. Todo jogador com conta tem ID.
  Trocar de conta e sair da conta ficam também nas configurações.
- **25/12/2026 · antitrapaça (Mod 476):** quem trapaceia com a conta leva suspensão que cresce: 1 dia, 1 semana, 1 mês, 3 meses, 6 meses, 1 ano.
- **25/12/2026 · peso do jogo (Mod 477):** o jogo tem de rodar em celular e PC fraco; imagem de modelo abre no tamanho que o aparelho aguenta, sem perder beleza no PC com placa.
  Nunca punir inocente por defeito do jogo: na dúvida, só recusa o save. O jogador vê o prazo e pode contestar; o criador perdoa em Conta > Suspensões.
- **27/12/2026 · mapa e vida (Mod 479):** acabaram os 10 corações: quem cai volta e tenta de novo. Acabaram os pontos de clicar para salvar: todo lugar descoberto
  fica no mapa e dá para viajar até ele; o mapa tem um botão LOJA. Trabalho em rodadas (FILA, U1 a U8), uma por vez, sempre com pesquisa antes. Imagem nova só no Leonardo.
- **27/12/2026 · menus (Mod 480):** nada de menu simples e escuro. Cada tela tem cor própria, arte do próprio jogo e movimento leve; texto de ler fica em ficha clara. Imagem de Bispo que o jogador ainda não venceu aparece só como sombra.
- **27/12/2026 · inimigos (Mod 481):** nada de boneco deformado ou sem roupa no jogo: modelo feio sai, não se conserta. Inimigo comum tem de ter corpo, arma e jeito de lutar próprios; ataca em sequência, usa investida e mostra efeito no golpe. Nunca mais de dois Cobradores golpeando ao mesmo tempo.
- **27/12/2026 · demônios (Mod 482):** os quatro demônios deram muito trabalho ao criador e têm de aparecer bastante: "eles tem que ser bastante aproveitados". Doze batalhas nas estradas dos Atos II a VI, sem repetir formação, com fala curta e motivo. Demônio comum usa todos os golpes e poderes que tem.
- **27/12/2026 · mundo (Mod 482):** nada de parede invisível. Onde o herói para, existe barranco, água ou construção que se vê, e o jogo avisa por quê.
- **27/12/2026 · falas (Mod 483):** "use frases melhores e que dê pra entender". Aviso de luta diz primeiro o que fazer ("Saia do círculo!"), sem descrever o golpe. Descrição de poder diz o que ele faz. Nada de "tu", "rubro", "carmesim", "singularidade" e parecidos (`tests/mod483-falas-claras.test.mjs`). Nome e título de Bispo não mudam.
- **27/12/2026 · abertura (Mod 484):** nada de marcha nem batalha na abertura. É só a tela de título com a Ganância e os quatro Bispos se mexendo (nunca parados) e a música que o criador escolheu (1:10 do filme antigo) em volta contínua. Robôs de fotos e vídeos saíram do GitHub a pedido do criador; ficam só os testes.
- **27/12/2026 · cavalo (Mod 485):** ninguém atravessa o mundo só a pé. O Teren deixa um cavalo para o herói em Eldória; ele vem na hora e serve em todos os atos, menos em lugar fechado e perto de luta. As asas continuam sendo o prêmio do Ato V.
- **27/12/2026 · variações do cavalo (Mod 486):** o criador pediu variações. São cinco cores do mesmo cavalo, com crina, faixa e patas brancas próprias; mudam só a aparência. Uma já é do herói e cada um dos quatro Bispos vencidos traz outra.
- **28/12/2026 · quem cai volta perto (Mod 487):** em qualquer ato, depois de cair numa luta o herói volta a poucos metros dela. Durante a luta ninguém despenca em abismo. Na arena da Véspera, o herói bebe água entre as lutas.
- **28/12/2026 · espadas (Mod 488):** o criador pediu para refazer a habilidade de TODAS as espadas, com efeitos grandes e exagerados, no nível de Genshin Impact e Arknights: Endfield. Espada nova só entra no jogo com habilidade própria.
- **29/12/2026 · personagens e combate (Mod 497):** "quando falo em excluir eu falo literalmente em excluir": modelo substituído sai do projeto, não fica de reserva. Nenhum inimigo usa a aparência do herói. A habilidade da espada sai mesmo no meio de um golpe. Em cima do cavalo o escudo funciona sem descer (o golpe montado mudou no Mod 504). O poder das estrelas não mexe na câmera.
- **29/12/2026 · Ato II (Mod 499):** saíram de vez as velas, o sino, o badalo, os velhos de cinza e a cadeira. VORGAZHEK é o comandante que perdeu uma guerra. O ato é uma perseguição a três carroças, o resgate no vulcão e a fuga da erupção. Toda conversa importante diz o que aconteceu, o que fazer agora e por quê.
- **29/12/2026 · Ato III (Mod 500):** saíram o vigia do sol, a peste, a trompa, os romeiros, o pão de sol, o espelho e o sino. ZAR'KHAEL é o carrasco que rouba os anos de vida. O ato é uma noite defendendo a porta da estalagem em quatro ondas, a invasão pela gruta, o cofre com o tempo ao contrário e o degelo, em que a cidade inteira se levanta.
- **29/12/2026 · evolução (rodada A3b):** nível preso a fragmentos, moedas que crescem por ato, magia que evolui com o uso, cavalo que evolui dentro da história e atividades variadas. Texto literal em `docs/galaxia1/PEDIDO-2026-12-29-EVOLUCAO.md`.
- **29/12/2026 · fragmentos da luz (Mod 501):** a luz do herói quebrou quando ele caiu. Cada ato tem três fragmentos, sempre com um dono de nome. Com os três, a lâmina desperta e o jogador escolhe um dom entre três, que pode trocar fora de luta. O nível para no limite do Despertar e o XP que sobra fica guardado. A força do inimigo é do lugar e nunca sobe com o nível do jogador.
- **29/12/2026 · moedas por ato (Mod 502):** quanto mais longe, mais moeda se ganha e mais caro fica. A Forja da Espada vale para todas as espadas e abre um degrau por ato. Preço aparece sempre inteiro, com ponto. Ninguém perde poder de compra na troca.
- **29/12/2026 · magias que evoluem e poder dos Bispos (Mod 503):** a magia cresce com o uso, por inimigo derrotado, e nunca perde nível. O caminho do nível III pode ser trocado sem custo fora de luta. O poder de cada Bispo fica na **marca** da mão do herói e continua com ele até o fim, mesmo quando os pactos se vão no Ato VI.
- **29/12/2026 · cavalo que evolui (Mod 504):** é um cavalo só, do começo ao fim, em oito etapas dadas pela história. Nenhuma missão dele pode ser ignorada. Do Ato II em diante o botão de golpe montado é do cavalo, ele não foge de luta em campo aberto e só derruba o herói depois de dois ou três golpes. A cor escolhida vale em todas as etapas. O voo do cavalo só chega depois das asas do herói, no Ato V.
- **29/12/2026 · cavalos por missão (Mod 505):** cavalo novo só vem de missão da história, nunca de lista nem de Bispo vencido. Cada missão tem um jeito próprio de jogar e nenhuma é só matar inimigo. O bônus fica para sempre, com qualquer cavalo escolhido. O Tordilho era do Leif, irmão da Mira.
- **29/12/2026 · partes sem luta (Mod 506):** todo ato tem pelo menos uma parte obrigatória que não se vence batendo, com regra própria e que não se repete em outro ato. Quem erra volta perto e sabe o motivo; quem faz perfeito ganha metade a mais.
- **29/12/2026 · Ato IV (Mod 507):** saíram o correio, as cartas, a peste, a mala 1.204, o envelope e a busca pela Lira neste ato. VÉRAXION é o juiz que vendia sentença, e a palavra dele vira lei dentro da torre. Cada piso é uma prova diferente; só o 3º e o 7º têm luta. A ordem do anjo aparece, e o herói não perdoa na hora: segue porque quer.
- **30/12/2026 · Ato V (Mod 508):** saíram a festa dos seis contratados, o Editor, o contrato, a página do livro, a sétima luta e a porta do leste. A Ganância oferece as asas e a vida de volta, e o herói recusa duas vezes. São cinco lutas, cada uma com uma armadilha própria. As asas voltam arrancadas das correntes, não dadas.
- **30/12/2026 · HUD (Mod 508):** "organiza esse HUD". Cada coisa tem um lugar só e um aviso fala por vez. No PC não aparece joystick nem botão de andar, só os poderes em fileira com a tecla embaixo. No celular os botões ficam em arco em volta do GOLPE. O que só serve às vezes aparece às vezes.
- **30/12/2026 · Ato VI (Mod 509):** saíram o Guardador, os quatro encaixes, a página que faltava, o fio de cem anos, a carta ao vento e a Lira presa. A travessia do deserto é um voo de verdade com o Verme atrás, com uma regra só (areia nas asas). O poder da Mira é um pedaço da Ganância: por isso ela morre junto, e ela sabe antes de lutar. Na última forma lutam o herói, o anjo e a Mira. O ouro que sobra corre para Eldória e puxa o Ato VII.
- **30/12/2026 · Ato VII (Mod 510):** saíram o rastro de ouro, o Marco, o selo engolido, a metade do pão, a Bia e o Caetano. Agora é a defesa de Eldória: tirar famílias do fogo, segurar a ferraria com quem foi salvo nos outros atos e derrubar o Gaspar com correntes. O Leif fica sabendo da Mira pela boca do herói. No fim a Inveja copia a Lira.
- **30/12/2026 · ordem do fim (Mod 556):** o dragão é o penúltimo e a Ganância é a última luta. Ela manda o Gaspar atacar Eldória quando o portão abre; a Mira só morre no fim e o Leif fica sabendo no dia seguinte.
