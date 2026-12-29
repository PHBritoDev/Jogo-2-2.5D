# FILA da Galáxia 1: o prompt semifinal do criador (17/12/2026)

> **Memória do trabalho.** Se a conversa for resumida, releia este arquivo, `docs/historia/COMBINADO.md` e a BÍBLIA, e
> continue do próximo `[ ]`. Um item por vez: branch → pesquisa de referência → implementação → testes → QA no jogo
> (captura) → PR → CI verde → merge → `[x]` com o número do PR → link do celular.
>
> O texto entre aspas em cada item é **literal** do criador (prompt de 17/12/2026). Não resumir o pedido dele.
>
> **Status:** `[ ]` a fazer · `[~]` em andamento · `[x]` feito (PR) · `[!]` bloqueado · `[?]` aguardando o criador.
> **Tamanho:** P (horas) · M (1 dia) · G (vários dias). **Risco:** baixo / médio / alto.

## Regras deste ciclo (do próprio prompt)
- Régua visual: Genshin Impact, Arknights: Endfield, Wuthering Waves, Star Rail, Shadow Fight 2/3, Elden Ring, Black Myth:
  Wukong. Narrativa e missões: The Witcher 3 e Cyberpunk 2077. Estudar a técnica e adaptar. Nunca copiar.
- Pronto **não é** "o código ficou verde". Cada habilidade é avaliada em: antecipação, execução, impacto, reação do
  adversário, VFX, som, recuperação e desempenho. Comparar com a referência em captura e refazer se não chegou lá.
- Nada geométrico cru (cilindro, cone, pontiagudo), fumaça sem núcleo, ícone genérico ou animação dura.
- **Meshy: no máximo 300 moedas no total deste ciclo, gastando o mínimo.** Reaproveitar antes de criar; um modelo por
  objeto; variações de cabelo, roupa e material em vez de vários NPCs. Tabela de gastos no fim deste arquivo.
  Passar do limite → parar e pedir autorização. Tripo: nunca, sem pedido explícito.
- Merge autorizado quando tudo estiver verde e testado. Nada de código quebrado só para fechar etapa.
- Mudança profunda de história, remoção de conteúdo importante ou mudança de arquitetura central → propor e pedir OK.
- No fim: relatório honesto de 13 pontos (etapas, problemas, melhorias, sistemas refeitos, modelos, créditos, testes
  automáticos e manuais, tempo real da jornada, pendências, branches/merges, situação final) e se o jogo está pronto.

## Aguardando o criador
- [x] **Referências das 4 espadas do jogador** (G23): chegaram em 22/12/2026 (`docs/galaxia1/referencias/`).
- [x] **Referência do ciclone da torre** (E5): chegou em 22/12/2026.
- [x] **Fotos do lugar final do deserto:** não precisou; o criador liberou a criação livre (E6, Mod 452).

---

## Reclamações do criador jogando do zero (29/12/2026, Mod 496)
**Só anotado. Ele disse "não é pra fazer nada ainda": esperar a ordem dele.**
- [ ] **V1 · Primeira tela travando:** "já na primeira tela do jogo tá meio lagado/travado".
- [ ] **V2 · Personagens deformados na primeira tela:** "tem alguns personagens que anda meio deformado, quero que dê uma melhorada nessa tela aí". Descobrir quais.
- [ ] **V3 · Tela "Galáxia 1 / Toque para começar"** (`#start-gate`): "tá muito simples e feia (...) dá um visual, uma identidade própria pra essa tela".
- [ ] **V4 · Conferir a ordem do começo:** ele achou que a cena de Deus e a dos planetas tinham sumido. As duas estão no código: noite em casa com a Lira → luta → céu → planetas → despertar. Confirmar com ele se era a cena da noite e se quer essa ordem.

## Pedido urgente de 27/12/2026 — terminar o jogo, uma rodada por vez
Regra dele: "PEÇO QUE NAO TENTE FAZER TUDO DE UMA VEZ , ESCOLHA QUAL FAEZR NESSA RODADA E FAZER CUIDADOSAMENTE E ORGANIZA TUDO" e "PEÇO QUE NAO SAIA
ALTERANDO TUDO DO MEU JOGO". Antes de cada item: pesquisar em vários sites e jogos de sucesso. Imagem nova só no **Leonardo** (o criador precisa conectar);
modelos do Meshy e do Tripo que já existem podem ser usados; gasto em ElevenLabs, Meshy ou Tripo só depois de perguntar com motivo e quantidade.

- [~] **U1 · Entrada, botões, mapa e corações** · G · médio · Mod 479
  "quando entro no meu jogo ja encontro 2 erros a tela nao fica centralizada completamente tenho que clicar em um button para isso, e se eu deixa meu jogo aberto por alguns segundos e nao clicar em nada ele pode desligar sozin"
  "quando entro na tela de planetas tem 5 buttons galaxias loja iventario missoes e configuraçoes mas nehum fuciona faça todos fuciona"
  "quando dou varios click na tela do meu cll dentro do jogo a tela tipo da zoom" · "peço que tire esses coraçoes (10) e o sistema dele"
  "tire aqueles ponto de spwns que tem para jogador clicar para salva no mapa pra depois teleporta [...] quando jogador descobre alguma area nova ou cidade tudo fica resgistrado no mapa ele pode teleporta pra qualquer lugar que ele quiser pelo mapa, e no mapa deixa um button de "loja" mas visivel"
  - Falta conferir em celular de verdade: tela cheia no primeiro toque e o desligamento sozinho (aqui não aconteceu em 40 s parado; agora o jogo guarda, avisa e volta mais leve se a placa cair).
- [~] **U2 · Inimigos** · G · alto · Mod 481 (feito, falta a opinião do criador): três Cobradores com corpo, espada e jeito de lutar próprios (o que emenda três cortes, o rápido que investe e contorna, o pesado que esmaga o chão), sequências escolhidas pela situação, rastro na lâmina e som por corte; em grupo se revezam e abrem a roda. Sozinho, o antigo chegava a ficar 14 s sem atacar; agora a maior pausa é de 1,5 s, com o mesmo dano total. Anjo-rig e Vitima-rig (deformados) apagados.
  "tem varios npc que eu enfrento que estao com skins repettivas , as animaçoes bugadas e sem "vfx" sem efeito visuais nos ataque sem inteligencia sem saber usar dash sem combos , apenas ataca todo bugado e recua , as espadas desses npc estao uma porcaria"
  - Demônios (Mod 482, pedido novo): "eles tem que ser bastante aproveitados". Antes só o Demônio 1 estava no Ato I, o 2 nos Atos I e II, o 3 no III e o 4 no IV. Agora há 12 batalhas nas estradas dos Atos II a VI (`demonios-estrada.js`). Corrigido: o Demônio 1 repetia o mesmo gancho em 80% das vezes e o Demônio 3 comum não usava poder nenhum.
- [~] **U3 · Mundo sem parede invisível, bloco solto, papel e fresta** · G · alto · Mod 482 (feito, falta a opinião do criador): onde o herói para agora existe barranco que se vê, ele desliza pela beira em vez de travar e o jogo avisa por quê (`passo-heroi.js`); pedras deitadas na encosta e com colisão (`assenta-pedra.js`); pedras da estrada rosa com volume; poeira redonda; sumiram a chapa cinza sobre o Rio Vendido, a linha dura entre o rio e o deserto e os buracos no chão da neve (`saia-chao.js`).
  "do nada tem alguma parede invisiveis em maior parte do jogo que nao consigo passa, achei varios blocos invisiveis e fltuando no ar , achei "coisas que parece 2d sem forma e volume parecido com papel" em lugares aleatorios do mapa [...] achei varias parte visiveis que parece com limbo do mapa"
- [~] **U4 · Falas naturais** · M · médio · Mod 483 (feito, falta a opinião do criador): lidas todas as falas do jogo. As conversas dos sete atos já estavam em linguagem normal e ficaram como estão. O exagero estava nos avisos de luta (agora dizem primeiro o que fazer), nas descrições de poderes, inimigos e galáxias, nos escritos da torre e nas barracas do Coliseu. As conversas antigas dos Atos III, IV e do final (`acts34-flow.js`, `finale-flow.js`) não aparecem mais no jogo e não foram mexidas. Corrigido junto: no golpe dos seis selos do Terceiro Bispo, o aviso de correr para a borda estava escondido.
  "tem varias cenas com palavras exagearadas sm sentido quem nem eu nem jogador entedenderia use frases melhores e que de pra etender [...] pesquisie em sites e principalmente jogs de rpg de historia"
- [~] **U5 · Abertura** · G · alto · Mod 484 (refeita, falta a opinião do criador): o criador não gostou do filme da batalha, então a marcha e a luta saíram. Ficou só a tela de título, viva: a Ganância no ar com a lua atrás, os quatro Bispos embaixo, cada um com repouso e gesto próprios, e a música da Ganância a partir de 1:10 do filme antigo, em volta contínua de 32 s. É vídeo (`abertura-video.js`), não 3D na hora: 1080p, 720p ou 480p conforme o aparelho; só economia de dados, 2G ou menos movimento ficam com a imagem. Para gravar de novo: `tools/abertura/`.
  "a abertura cinematica ta travando muit falça seguinte se faça essa abertura cinematica aparecer em celulares potentes e pcs ou aparelhos potente mas peço que tente da uma redenrizada, e melhore a batalha cinematica [...] diminua a quantidad de npcs na luta [...] luta fluida com movimentaçoes dahs jump saltos etc se quiser pode ate usa blender"
- [x] **U6 · Loja e inventário bonitos; desenho dos poderes** · G · médio · Leonardo conectado em 28/12/2026; 6 artes feitas no Mod 493 com o OK do criador (gastou 48 créditos, não 120)
  "melhore visual da loja de inventario ta simpels e feio demais" · "confira se os designer dos poderes nao sao feito de code [...] se a resposta for sim entao peço que mude isso pode fazer imagens no leonador ia nao use meu eleevnlabs para gera imagens e nao quero imagens com cara de ia ou generico"
  - Pedido novo de 27/12/2026, passa na frente das outras rodadas: "peco que der mas vida ao jogo, nao curto muito esses menu simples com essas cores simples e escura da uma pesqusias de menus de jogos e tebta melhorar o nosso"
  - Mod 480 (feito, falta a opinião do criador): cada tela com a sua cor; pausa mostra o mundo com a câmera passeando; inventário novo com o herói grande, cartas e troca de poder em dois toques; missões com o lugar e o Bispo de cada ato (sombra até a vitória); mapa em pergaminho; loja em veludo e ouro. Os ícones dos poderes viraram fotos dos efeitos de verdade, tiradas no jogo (nenhum crédito gasto). Corrigido: PULAR na demonstração da loja deixava o poder ligado.
  - Mod 493 (28/12/2026): seis pinturas do Leonardo no fundo do inventário, casaco, pergaminho, conquistas, arquivo e área selada da loja (`assets/ui/artes`).
  - Mod 494 (28/12/2026), carregamento, **só no PC, sem publicar por ordem do criador**: os 433 módulos da abertura saem de uma lista pronta (`abertura-lista.js`, gerada por `tools/carregamento/lista.mjs`), 24 de cada vez em vez de 6. Entrou módulo novo: rodar o gerador (um teste avisa). Pedir os modelos 3D adiantado foi testado e retirado: não ajudou. Só a etapa do código, no site real com a CDN fria: antes 17,8 e 11,4 s; depois 6,9 e 3,8 s. Versão final jogada por 1 minuto, sem erros.
- [x] **U7 · Montaria** · M · médio · Mod 485: cavalo desde Eldória, no começo do Ato I, com o modelo que já estava no projeto (nenhum crédito gasto). Tecla Z ou botão CAVALO; galope é o dobro da corrida; desvia sozinho de árvore e pedra; atacar desce lutando. As asas continuam no Ato V. Monta em pelo: não há sela no projeto. **Mod 486 (pedido do criador):** cinco cavalos na aba Cavalos do inventário — baio, alazão, tordilho, palomino e preto; o baio é do começo e cada Bispo vencido traz outro
  "se jogador tive que sempre ir a pe correndo pode ser chato e cansativo entao eu te recomendaria coloca em algum ato algo como alguma montaria ou jogador desbloquear as asas"
- [x] **U8 · Jogar do zero ao fim, corrigindo na hora, e o relatório** · G · alto (junta R8, Z1 e Z2)
  - Mod 487 (28/12/2026), Atos I a VII jogados pelo piloto: a Ganância podia terminar fora da arena e travar a luta final (corrigido); quem caía nos Atos IV a VI renascia a quase 1 km (agora volta a poucos metros); ninguém mais despenca em abismo durante a luta; a bússola do Ato VII manda pela ponte da vila, porque o rio é fundo; árvores na frente da câmera ficam transparentes; mais convidados na festa; o herói recupera fôlego entre as lutas da arena.
  - Mods 489 a 492 (28/12/2026), partida do zero ao fim em 1 h 28 min, 5 mortes, nenhum erro: corrigidos o rio que prendia o herói, o buraco entre pedras, a câmera que perdia o herói nas magias do céu a seta da festa e a bola vermelha na estrada de Eldória. Relatório em [RELATORIO-FINAL.md](RELATORIO-FINAL.md).
- [x] **U9 · Habilidade de todas as espadas** · G · alto · pedido de 28/12/2026: "refaça todas a skill de espadas … se alguma espada nao tiver skill entao faça me supreenda … usa efeitos de vfx grandes e exagerados e usa genshi impacto endfiled entre outros jogos como referencia". As cinco já tinham habilidade; as cinco foram refeitas (Mod 488, `ritos-espadas3d.js`): Chamado = cortes parados no céu e a espada gigante caindo; Caveira = quatro espadas em brasa saindo do chão; Vigília = lua de sangue e garras; Presa = rasgos no ar e dragões gêmeos; Sol = coroa de espadas e o sol caindo. Conferido dentro do jogo nas cinco, a 60 quadros.
  "quando termina absolutamente tudo vai me fala se esta divertido ou se esta faltando algo e vai principalmeente me fala o tempo que vc demoroou pra zerar oque estava chato repetitivo enjoativo ou ruim" · "veja se meu jogo esta completamente redenrizado [...] so peço que nao jogue fora nem abra de mao os nossos graficos"

## Pedido de 22/12/2026 (noite) — ordem das próximas rodadas
Referências do criador em `docs/galaxia1/referencias/` (quatro espadas e o ciclone). **Meshy e Tripo sem crédito: gasto zero.** ElevenLabs liberado, só o
necessário. O criador está dormindo: decidir sozinho, pesquisar antes, testar jogando, merge com tudo verde, e deixar lembrete para a rodada seguinte.

- [x] **R1 · As 4 espadas (G23)** · G · alto — feito (Mod 467).
  "tente fazer essas espada 3d em algum site so nao gaste no meu meshy pq ja estou sem creditos , nem no triplo tenta fazerv em outro site e se a qualidade n ficar muito boa tenta disfarca com efeitos vfx cada espada tem combos e esgrima propria e vfx proprio nada repetido coloca um vfx com qualidade boa nada generico"
- [x] **R2 · Ciclone da torre (E5), vórtice e dragão dos poderes** · M · médio — feito (Mod 468).
  "pedi weorl dos poderes veja se ja foi feito e aquele poder onde jogador invoca um dragao peço que aproveite os modleos 3d no meshy/triplo ia , e veja se e necessario fazer mas poderes pro jogador vc balanceia tudoi"
- [x] **R3 · Asas do Anjo e do herói no céu; voo** · G · alto — feito (Mod 469).
  "tire essas asa superficiais do anjo e do player la na parte do ceu [...] aproveite as asas 3d q ja existem no projeto e coloca uns efeito nelas, e peço que coloque em algum ato da historia que libere o jogador de poder voar com as asas e voar por muito tempo consome mana [...] mas fo faça isso se for da certo pq coloca voo muito daria toda logica jogo praticamnete, principalmente na area de comnbate , entao veja se realmente vale apena"
- [x] **R4 · Loja com uma mulher (N6)** · G · médio — feito (Mod 470).
  "eu prefiro q na loja vc coloque alkguma mulher , nunc ase esqueca de fazer pesquisas sobre tudo  n faça nada as cegas"
- [~] **R5 · Trilha sonora** · G · médio
  - Mod 478: 8 faixas novas (menu, loja, luta 1 e 2, chefe pequeno, brasa, gelo, areia), 5.986 créditos do ElevenLabs. Medido: andamento pedido, −17 LUFS, nenhum estouro, laço em compassos inteiros sem degrau. Falta ouvir dentro do jogo e a opinião do criador.
  "melhore a trilha sonora do jogo inspirado em shadow fitgh2 , memory robot, etc pesquise bastante sobre trilha sonora tecnicas piscologicas quero q jogador sintasse se atraido pelo os sons do jogo nao pode ter nada enjoativo ou chato demais pode usa meu elevenlbs so nao gaste tokens atoas"
- [ ] **R6 · N7, N8, H1, W1 e desempenho na web** · G · alto
  "nao se esqueca de redenriza jogo sem destruir a qualidade ele vai rodar na web mas tem que ter qualidade aburdas para aparelhos mas potentes"
- [~] **R7 · Save no Supabase e segurança (penúltimo)** · G · alto · Mod 474: contas, save conferido no servidor e ADM fechado; falta o criador ajustar o painel e testar com conta de verdade
- [~] **R9 · Tela inicial 3D, entrada social, ID e troca de conta** · M · alto · Mod 475; falta o criador ligar Google, Facebook e Discord no painel e testar com conta de verdade
- [~] **R10 · Antitrapaça com suspensão que cresce e contestação** · M · alto · Mod 476; falta testar com conta de verdade
- [~] **R11 · Jogo mais leve na memória** · G · alto · Mod 477; falta conferir em celular de verdade
  - Medido na primeira aldeia, uma cópia só (`tools/qa/memoria.cjs`), nos dois processos do navegador que mais pesam: 3,4 GB antes; 2,0 GB em PC com placa; 1,6 GB no nível leve.
  - Imagens de modelos na placa: 1.087 MB → 533 MB (PC com placa) e 218 MB (leve). Cópia repetida na memória comum: 1.037 MB → 100 e 39 MB.
  - Nível leve: celular, até 4 GB, PC sem placa dedicada ou gráfico em Baixo. `?imagens=leve|cheia|maxima` força um nível.
  - O que saiu de cena há 90 s sai da placa quando passa do limite do aparelho; forçado em teste, reabriu igual.
  - Neste PC (16 GB) só uma cópia do jogo por vez em teste.
  "vai pro penultimo passo banco de dados recomendo usa supabase pra salva todo proguesso do jogador aonde ele estava quando deslogou etc e principalmente na area de segurança eu vou postar ese jogo na web entao pode ter muito trapaçeiros entao faça segurança extremamente pesada"
- [ ] **R8 · Jogar tudo e julgar (último: Z1, Z2)** · G · médio
  "quando termina tudo peço que jogue jogo e veja se esta divertido desbalanceado impossivel de zerar ou chato"

## ETAPA 1 · Auditoria e ferramentas (antes de tudo)
- [x] **A1 · Varredura do mundo inteiro** · G · baixo — Mod 431: `node tools/qa/varredura-mundo.cjs [--atos ato1,...] [--fotos 4]` gera `docs/galaxia1/auditoria/VARREDURA.md`, `varredura.json` e fotos. Achados ainda abertos estão nos itens B10/B12 e no fim da fila.
  "Eu peço que dessa vez você realmente corrija tudo. Você teste manualmente, use algum mod de ADM, use alguma configuração aí, faça alguma configuração que faça você conseguir ver cada parte do mapa ali de forma mais fácil e corretamente pra você possa corrigir tudo, sem deixar nenhum mini detalhe errado ali."
  Ferramenta em `tools/qa/`: percorre cada área com `SevenSinsDebug3D` e acha objeto flutuando, afundado, sem colisão,
  parede invisível, buraco no terreno (céu ou fim de mapa aparecendo), NPC sem animação e modelo repetido. Gera lista com
  posição e foto. A lista alimenta os itens B9–B12 e D1.
  Pronto: relatório em `docs/galaxia1/auditoria/` com contagens por área e capturas.
- [x] **A2 · Jornada real cronometrada** · G · baixo — feito (Mod 451), relatório em `docs/galaxia1/auditoria/JORNADA.md`
  "veja se a jornada tá, tipo, muito sem graça, tipo o jogador anda quilômetros e quilômetros sem, tipo, sem jornada, sem objetivo, sem missão nenhuma. Veja se isso tá acontecendo pra poder melhorar isso aí. Ou veja se as missões estão fazendo sentido, se as missões estão dando propósito ao jogo, se estão, se sentido fáceis demais ou muito chatas e genéricas"
  "se quiser pode ate mesmo jogar o jogo testar ver oque falta ver enquanto tempo vc zera , se trm algo impossível etc"
  Jogar da abertura ao fim do Ato VII: tempo por ato, trechos sem objetivo (> 3 min), missões confusas, bloqueios,
  inimigos fáceis ou impossíveis, quedas de FPS. Uma passada com ADM para inspecionar e outra sem ADM.
  Pronto: `docs/galaxia1/auditoria/JORNADA.md` com tempos e problemas. Onde parar, dizer onde e por quê.
- [x] **A3 · Desempenho do combate no mundo** · M · médio — feito (Mod 462)
  "quando eu luto contra demônios pelo mapa, meu jogo trava demais, fica muito lagado, tipo, o combate tá muito lag, não tá nada fluido e tá muito ruim, horrível."
  Medir FPS, chamadas de desenho e picos (shader compilado na hora, VFX, IA) nas lutas do mundo. Corrigir a causa.
  Pronto: luta com 4 demônios sem queda abaixo da meta, com números antes/depois.

## ETAPA 2 · Fundação: o que quebra o jogo ou a luta
- [x] **B1 · Paredes invisíveis na jornada e nas dimensões** · Mod 431 e 463 — arenas dos Bispos 3–4 e da Ganância com 1,7 a 2,3 vezes mais chão, sem nada barrando no meio; onde a arena acaba sem parede, um véu aparece quando o herói chega perto. A bússola mira só até onde o caminho está livre e contorna o que está na estrada (`miraLivre`). Medição: `tools/qa/rota-guiada.cjs`.
  "ao redor da jornada, várias e várias vezes, quando eu tentei fazer a jornada pelo mapa ali, tipo seguindo os atos, encontrei várias paredes invisíveis até mesmo na frente da jornada, tipo tinha aquele negócio lá, o círculo me indicando aonde que eu devo ir. Aí eu segui esse círculo e simplesmente me deparava com uma parede invisível."
  "na dimensão do Bispo 3 ao 4 e a ganância, quero que aumente um pouco a área ali de se como mover, de andar, porque tá meio curta ali, tem umas partes que tá que eu não consigo muito, parece que tem uma parede invisível ali no meio do mapa. Veja certinho isso. Faça eu atravessar os objetos, por favor."
  Arquivos: `jornada3d.js`, `sakura-route3d.js`, `zarkhael-dimension3d.js`, `veraxion-hall-dimension3d.js`, `greed-abyss3d.js`, `arena-collide3d.js`.
  Pronto: robô anda a rota guiada inteira sem travar; arenas dos Bispos 3–4 e da Ganância maiores, sem bloqueio no meio.
- [x] **B2 · Dano em lugar alto (montanha)** · P · médio — Mod 431: inimigo e bando usam o mesmo chão do herói (`squadGroundAt`: rochas, deques, pisos de Sakura); teste `bando-chao-alto-mod431`.
  "quando eu subo em alguma montanha pra batalhar contra algum NPC, monstro, sei lá, parece que meus ataques não contam, porque parece que meu ataque ele tem algum limite de posição definido lá embaixo. Por exemplo, se eu atacar esse NPC lá embaixo, aí sim eu consigo causar dano nele. Mas se eu atacar ele em cima, parece que a posição do meu dano vai lá embaixo por estar na montanha."
  Investigado (Mod 429), não corrigido ainda: os inimigos do bando usam `terrainHeightAt` (relevo + rochas lisas), mas o herói também pisa nos apoios de `eldoriaWalk.supportAt` e `rockSupportAt`. Em cima desses apoios o herói fica mais alto que o Y do inimigo e o golpe passa por cima. Precisa repetir no jogo para achar a montanha exata antes de mudar o chão do bando. Pronto: teste com alvo em encosta alta acerta.
- [x] **B3 · Golpe dos chefes que pega e não dá dano; esgrima que volta ao lugar** · M · alto — parcial (Mod 432). Medido com `node tools/qa/golpes-chefes.cjs --luta` (herói parado, IA livre). Contatos que encostavam e saíam sem dano: Bispo 1 de 8 para 0, Bispo 2 de 13 para 1–3, Bispo 4 de 11 para 0, Ganância de 20 para 4. Três causas corrigidas: (1) a graça de 850 ms depois de um acerto engolia cortes novos; agora um corte diferente fere se já passaram 300 ms do último dano. (2) A janela de dano fixa de ±0,1 s pegava só o fim do arco; agora sai do traço da lâmina. (3) Com o chefe colado, o braço que leva a arma também conta. Mod 436 (medido de novo em luta real): a Ganância colada errava porque, encostada na borda, o corpo dela ficava dentro da célula bloqueada e o teste de parede começava nela — 18 erros a <1,6 m → 0–1. O Bispo 1 abria o Corte Duplo a 2–3,4 m: agora o chefe se aproxima antes do 1º corte (até +2,2 m) — 18 → 28 acertos em 45 s. A "esgrima que volta ao lugar" não apareceu nas medições. **Mod 444 — causa achada e corrigida:** o clipe do golpe duplo (Corte Duplo do Bispo 1, Sentença de Dois Tempos do 2, Ceifa Dupla do 3, Sentença Rubra do 4, Ceifa Gêmea da Ganância e Garras Gêmeas do Demônio 3) já começava com o quadril a mais de um metro do centro: o corpo saltava de lugar, cortava longe e voltava num tranco. Agora todo clipe preso no lugar é recentralizado na pose de guarda. Medido em luta real (45 s cada, herói parado): desvio do corpo ≤ 0,07 m em todos os golpes; acertos/janelas — Bispo 1 31/32, Bispo 2 39/45, Bispo 3 39/39, Bispo 4 44/47, Ganância 51/51.
  "tem alguns ataques dele que não tão, eu tô parado, ele vem e me ataca, só que a animação tipo reseta o lugar que ele tá. Ele faz, ele me ataca, ele erra o ataque mesmo estando colado em mim." (Bispo 1)
  "Tá tipo resetando o lugar que ele tá e ele erra alguns ataques, tipo mesmo estando ao meu lado, tipo sem motivo nenhum. Ele ataca eu e mesmo assim o ataque parece me pegar, mas não me pega, não me causa dano." (Bispo 2)
  "Não sei se a esgrima dele tá resetando no lugar que ele tá. Mas você confere pra nós" (Bispo 3)
  "Bispo 4 também tá do mesmo jeito, tem alguns ataques deles que mesmo me acertando, mesmo pegando em mim, não conta o dano e parece que não me acertou, mesmo tendo me acertado. Então você corrigir isso em todos os bispos e provavelmente a ganância também tem esse bug."
  Provável: o root motion do clipe anda e o corpo volta no fim, e o dano é medido na posição antiga. Arquivos:
  `boss-choreography3d.js` (`bossTraceContact`), `vhazrael-choreo3d.js`, `*-squad3d.js`, `boss-director3d.js`.
  Pronto: teste por chefe: golpe que encosta no herói sempre dá dano; o chefe termina o golpe onde a animação deixou.
- [x] **B4 · Ninguém consegue reagir sob sequência de golpes** · M · médio — testado no Mod 436: herói ataca/esquiva logo após ser atingido em 82 de 85 tentativas; Demônio 1 sob ataque contínuo por 9 s cambaleia, segura a postura e revida 3 vezes. Mod 433: postura do herói (golpe leve não corta a ação nem prende na dor; quebra no 3º golpe seguido ou 1 pesado ≥12 % da vida); 3 acertos em 2 s abrem 1,1 s de respiro em que nada fura a graça; todo inimigo ganha 1,4 s de armadura depois de 4 cambaleios em 2,5 s.
  "quando eu dou muita sequência de golpe no inimigo, ou quando o inimigo dá muita sequência de golpe em mim, meu personagem, tipo, ele trava ou eu travo. Por exemplo, eu não consigo atacar quando ele me ataca de forma repetitiva. Eu não consigo atacar de forma nenhuma. A mesma coisa acontece com o inimigo."
  Pesquisa: janelas de cancelamento, *poise*/superarmor, invencibilidade curta depois de N golpes (Genshin, Elden Ring).
  Pronto: depois de uma sequência os dois lados têm saída (dash, contra-golpe ou poise).
- [x] **B5 · Bispo 4 gruda dentro do herói depois do teleporte** · P · baixo
  "Ele tem uma habilidade de teleportar quando ele joga lá no inimigo. Quando isso acontece, ele fica praticamente grudado dentro de mim. Pra mim sair, eu preciso dar um dash pra mim sair dele."
  Feito (Mod 428): `freeNear` encolhia o ponto "atrás do herói" até cair em cima dele (parede atrás ou espada esquivada que parava no herói). Agora exige folga de 1,5 m de qualquer alvo; teste novo falha sem a correção e passa com ela.
- [x] **B6 · A câmera fica nos poderes e perde o herói** · P · médio
  "tem ataques de poderes deles que eles usam poder, aí a câmera fica focada nesse poder. Aí meu personagem sai da câmera, eu fico andando, mas a câmera não fica focada em meu personagem, ela fica focada no poder até esse poder acabar [...] A câmera tem que ficar sempre focada em meu personagem, casos excessivos [...] só uma personagem ultimate."
  Feito (Mod 428): Eclipse (Bispo 2), Quatro Sentenças e Quatro Vórtices (Bispo 4) pediam a câmera como se fossem ultimate. Agora pedem como `power`, que o `camClaim` recusa. Não achei câmera própria nos poderes do Bispo 3; conferir no jogo no C4.
- [x] **B7 · Poderes do herói não chegam em quem voa** · M · médio — Mod 444: Ruptura em X, Fênix e Chuva de Estrelas seguiam o chão; agora sobem atrás de quem voa. Cerco, Juízo e a onda da Aurora corrigem o rumo (dash ainda escapa do Cerco). Visto no jogo: Ganância parada a 6 m de altura (Estrelas 270, Fênix 54, Juízo 160 de dano) e Gaspar voando livre (Estrelas 66, Fênix 34, Juízo 160). Os Portais e o Dragão do Julgamento já miravam em altura. Ruptura em X, Cerco, Portais, Dragão e Aurora: conferidos só por simulação.
  "quando eu uso um poder que eu tenho atualmente, ele tipo não chega até personagens que sabem voar. Por exemplo, tem um poder aqui na ganância e no dragão que voam, meu poder não chega até eles."
  Pronto: cada poder tem mira em altura ou área vertical; teste contra a Ganância e o Gaspar no ar.
- [x] **B8 · Queda e morte no jogo inteiro** · M · médio — Mod 433: o piso virtual das dimensões (caverna, vulcão, Ganância, chão geral) não segura mais a câmera no alto quando o herói cai; morte única em todo o jogo: câmera lenta, tela em cinza, vinheta, título "VOCÊ CAIU"/"DERROTADO" até rematerializar. Medido no abismo da jornada: câmera a ≤2 m do herói em toda a queda.
  "quando eu caio de um lugar alto em alguma dimensão, algo do tipo, minha câmera fica tipo lá em cima, preso meu boneco cai sozinho lá embaixo. Aí morre de forma, sei lá, muito genérica. Tente adicionar algum efeito de morte, alguma coisa tipo na tela de morte. [...] E não é só em uma dimensão, é em todo o jogo."
  Arquivos: `hero-traversal3d.js` (já tem `followFocusY`), tela de morte. Pronto: em todo mapa a câmera acompanha a
  queda; morte com animação, efeito e tela própria, igual em todo lugar.
- [x] **B9 · Cinzária: "magma" onde o herói afunda** · P · baixo
  "Agora que falando da cidade de Cinzaria, te mandei até um print porque que diabo é isso? Tem sei lá, um negócio de magma, algo que eu tô afundando aqui dentro."
  Feito (Mod 427): era a crosta de Cinzária engolida (`brasa3d.js`). `CircleGeometry` só tem centro e borda, então o miolo era um cone liso acima do chão e o herói parecia afundar. Agora anéis radiais seguem o relevo. Conferido no jogo, antes e depois, no início do Ato III.
- [x] **B10 · Castelo de Invernália** · G · médio — feito (Mod 462)
  "Ele tá praticamente flutuando. Tem vários objetos flutuando ao redor dele. Tem umas casas coladas meio aleatória dentro, ao lado do castelo ali. Tem algumas árvores bugadas ali. Tem várias coisas flutuando, tem lugares que afundam, tem lugares que eu atravesso. Tem dentro do castelo tem parede, parede invisível, assim, em lugares aleatórios."
  Arquivos: `invernalia-town3d.js`, `invernalia-art3d.js`, `gelo3d.js`, `sakura-masonry3d.js`. Pronto: varredura A1 da área com zero erros e capturas.
- [x] **B11 · Ato II: caverna do vulcão** · M · médio — feito (Mod 462)
  "naquela caverna do subterrânea do vulcão. Então, queria que você visse se tá tudo certo, se as missões estão boas. Percebi também que tem alguns lugares que estão sem massa, sem matéria ali, consigo atravessar. Tem algumas falhas ali pelo mapa, vários objetos invisíveis ali, objetos em lugares que não faz sentido, objetos flutuando e várias coisas."
  Arquivos: `volcano-cave-*.js`, `volcano3d.js`, `act2-flow.js`.
- [x] **B12 · Ato I: montanhas furadas e objetos flutuando** · M · médio — feito (Mod 461)
  "Tem algumas montanhas no início do jogo, aquelas montanhas mais verdes. Algumas delas tem tipo um buraco branco, como se fosse a linha, tipo do mapa, do fim do mapa. [...] E tem algumas montanhas que estão com textura, uma qualidade bem ruim, bem superficial. Recomendo você melhorar essa qualidade nessas montanhas ou eu recomendo você fazer outra montanha e colocar no lugar dessas."
  "no ato 1 ali também tem uns objetos meio flutuando. Por exemplo, tipo um negócio de sentar, sei lá"
  Arquivos: `eldoria-far-ridges3d.js`, `eldoria-valley-landscape.js`, `MontanhaEldoria01.glb`, `seated-pose3d.js`.
  Pronto: nenhuma fresta mostrando o fim do mapa; textura de rocha/grama no nível da régua.
- [x] **B13 · Pontos de renascer: um por cidade, com viagem rápida** · M · médio — feito (Mod 460)
  "você colocou um monte de spawn ao redor de todo o mapa. Isso tá bem ruizinho, sabe? Eu queria que colocasse um ponto de spawn pra cada cidade. Cada cidade deve ter um ponto de spawn quando o jogador aperta pra definir os pontos lá. Aí ele nasce exatamente naquele lugar. E ele consegue se teleportar pelo mapa também pros lugares que ele já definiu com ponto de spawn. E tente colocar em lugares estratégicos também [...] pra não ficar afundando no mapa, né? Não ficar afundando nos pés do jogador"
  Arquivos: `eldoria-shelter3d.js`, abrigos em `jornada3d.js`/`estrada-cartas3d.js`/`via-contratados3d.js`, `map3d.js`.
  Pronto: um ponto por cidade (mais os estratégicos), base sólida, ativar → renascer ali → viajar pelo mapa.
- [x] **B14 · Caverna do Ato I: voltar a caverna da escada gigante** · M · médio — feito (Mod 460)
  "eu entrei na caverna do mundo 1. Eu achei algo estranho. Eu acho que é porque eu acho que tá usando a caverna errado, porque eu me lembro de ter tirado essa caverna. Eu coloquei outra caverna melhor, onde tem até mesmo, tipo, outra dimensão dentro dessa caverna, onde tem uma escada gigante. Nessa escada lá em cima tem outro lugar enorme lá que era pra ser a batalha final contra o mini boss pra depois enfrentar o boss final. Quero que você procure se ainda existe e coloque no lugar"
  Pista: a caverna da subida existe no código (`ascension-cave3d.js`, `ascension-ascent3d.js`, `ascension-layout.js`).
  Conferir qual caverna o Ato I usa hoje e ligar a certa. Pronto: entrar pela trilha do Ato I leva à caverna da escada.
- [x] **B15 · Tirar a primeira pessoa** · P · baixo
  "Peça também que tire esse modo de primeira pessoa, não quero mais esse modo de primeira pessoa. Tire ele, deixe apenas os outros modos, tipo de terceira pessoa e tal."
  Feito (Mod 427): a distância mínima da câmera é 2,2 m e o botão de câmera alterna perto/longe.
- [x] **B16 · Tirar casaco e penalidade de frio** · P · baixo
  "quero que tire esse negócio de comprar casaco sim ou não e negócio de frio, 15% de atividade perdida, 10% de mana perdida, 0,1% de vida. Tira isso."
  Feito (Mod 427): `climate()` não tira mais nada; o Eskil só conta a pista da Lira (o casaco pequeno da menina de trança), sem venda.
- [x] **B17 · Teclas** · P · baixo
  "Em questão das teclas, os buttons, eu recomendo que você dê uma pesquisada ali como que os jogos definem as teclas do button [...] coloca umas teclas que realmente fazem sentido ali no golpe de ataque, de teste, correr."
  "eu queria que você deixasse o Dash aí com a tecla Q pra ser mais confortável pra nós. Mas se você ver que tem outra tecla que deixa mais confortável ainda, você me avisa"
  Feito (Mod 427): dash no Q (o Shift continua), ultimate no 4 e no V. Mantido do padrão de ação (Genshin/WuWa): WASD, Espaço pula, clique golpeia, E/F interagem, Tab troca alvo, 1–3 magias, R habilidade da espada. Revisar o resto junto com o C1.

## ETAPA 3 · Combate e IA
- [x] **C1 · Combate do herói no mundo: golpes, ar, dash, pulo** · G · alto — feito (Mod 443): cada golpe que entrava travava o jogo 150–900 ms no quadro do acerto (a varredura da lâmina fazia ≈2.400 consultas de colisão num quadro); agora a oclusão responde por células de 10 cm com cache — quadros do combo ficam em ~30 ms, 16/16 golpes acertam. O botão GOLPE mostrava a tecla J, que não existe desde o contrato do PC (Mod 391); agora mostra X. Testado no mundo com teclas reais: chão ×3 → Ascensão → pulo → 3 cortes aéreos → Queda, 6 de 7 acertos com o inimigo se defendendo/agarrando; dash cancela o golpe na hora. Antes (Mod 434): combo aéreo agora tem 3 cortes diferentes (diagonal → crescente alto → roda no ar) antes da Queda do julgamento, escolhidos pelo pico de velocidade da mão no clipe; no ar o analógico conduz o herói e, sem alvo, cada corte avança; todo golpe que entra dá um tranco visível no inimigo, mesmo com chefe/armadura. Mod 436 (testado no laboratório do Demônio 1, 4 de 4 repetições): combo completo chão ×3 → Ascensão lança (~2,6 m) → pulo → 3 cortes aéreos seguram o alvo no ar → Queda do julgamento arrasta o alvo e acerta no chão: 7/7 golpes acertam. O 2º corte aéreo antigo era a volta da arma (nunca acertava) e foi trocado. Todo golpe que entra tem hitstop ≥ 55 ms e tranco curto de câmera.
  "Meus golpes estão muito ruins, tipo fracos demais, genérico. Então melhore isso, melhore a jogabilidade do combate [...] O combate tá até que bom, só que ali no mundo real, ali no mundo mesmo do jogo tá uma bosta. E quando tenta colocar uns combos de ataque aéreo [...] meu personagem fica literalmente parado atacando. Uma bosta. Meu personagem fica todo turno parado atacando no ar, sem fazer nada. Então tente colocar animações ali no ar. Tente pegar referência de Genshin Impact ali em questão de animações, de combos de ataque"
  Arquivos: `prota-combat3d.js`, `sword-rites3d.js`, `combat-mobility3d.js`, `protagonist-aerial3d.js`, `sakuga-impact3d.js`.
  Pesquisa: *hitstop*, tremor de câmera, reação do alvo, combo aéreo (lançar → golpes no ar → golpe de queda).
  Pronto: vídeo/capturas do combo de chão e do aéreo; alvo reage a cada golpe.
- [x] **C2 · IA dos Demônios 1–4** · G · alto — parcial (Mod 437): diretor novo (`demon-director3d.js`) por cima do cérebro de cada espécie. O demônio emenda 2–4 golpes (mais na fúria, abaixo de 50 %), fecha distância com passo-dash, no fim da sequência recua com dash invulnerável e solta poder (ataca recuando) ou volta cortando; persegue quem foge com dash (Demônio 1 às vezes salta); esquiva lateral e contra-golpe quando o herói golpeia colado; relógio de poder (6,5 s / 4,2 s na fúria) junta esgrima e poder. No grupo só um pressiona por vez: quem fecha a sequência cede a vez (1,8–2,6 s) e outro assume. Medido em luta real (`tools/qa/ia-demonios.cjs`, 40 s, herói parado/pressionando/recuando/esquivando), golpes antes→depois: D1 5→9, D2 3→11, D3 11→22, D4 3→8; combo mais longo D2 1→11, D4 1→6; dashes D1 2→11, D2 0→6, D4 6→13; poderes mantidos (D2 6, D4 7). Dano num herói parado 10 s: 58–75 de 500. Herói pressionando quase não apanha (o demônio é interrompido). Grupo de 3: no máximo 2 golpes ao mesmo tempo, e todos revezam. Falta: combo aéreo dos Demônios 2–4 (sem animação de salto; ver C3 e animações) e defesa/escudo mais visíveis. **Mod 444:** Demônios 2, 3 e 4 ganharam combo aéreo (decola → corta no ar → despenca, com janela de castigo no pouso; sobe atrás do herói que pula), apara visível com contra-golpe e escudo próprio (2 e 4; o 3 só apara). Em 40 s de luta cada: 3 saltos por demônio (antes 0).
  "peço que melhore mil vezes a IA do Demônio 1, 2, 3 e 4. Coloque uma IA muito melhor, por favor. Coloque IA vários combos. Ele sabe recuar, atacar, dar dash, tem combos aéreos também. Sabe atacar recuando, sabe usar esgrima e combinar com poderes que eles têm."
  Arquivos: `demon1-combat3d.js`, `demonio2/3/4-combat3d.js`, `enemy*-squad3d.js`. Pesquisa: Utility AI, *token* de ataque
  para grupo (não atacam todos juntos), *telegraph*.
- [x] **C3 · Esgrima e animações do Demônio 4** · G · médio — Mod 444: sem gasto de Meshy. As garras agora têm jogo de pernas (pisa, empurra, baixa o quadril), o Frenesi avança a cada rasgo e há três golpes só dele: Chicote da Cauda (gira e varre em volta), Ferroada (cauda por cima do ombro) e Abocanhada. Três cadeias novas. Conferido quadro a quadro no jogo, sem deformar o corpo.
  "O Demônio 4 tá com uma esgrima horrível. O Claude anterior colocou uma animação bosta nele de atacar com a garra e ficar parado. Ele literalmente dá dois tapas com a garra e fica parado, atacando parado lá. Você pode usar animações ali do Mesh ou pode fazer por conta própria no Blender. [...] eu quero animações realmente que façam sentido, que tenha identidade própria pra ele, sem copiar dos outros. E quero realmente ataques que façam sentido sem deformar o corpo."
  Arquivos: `demonio4-rig3d.js`, `demonio4-runtime3d.js`, `Demonio4.glb`. Gasto possível: animações Meshy (3 por ação).
- [x] **C4 · IA dos Bispos 1–4 e da Ganância; poderes por fase de vida** · G · alto — feito (Mods 435, 436 e 445). Mod 445: a medição mostrou que o chefe ferido conjurava igual ou MENOS que o inteiro (a sequência de espada crescia na fúria e o poder só saía no fim dela). Agora o relógio do poder interrompe a sequência, aperta a cada fase, e o golpe acelera 5/12/20 %. Poderes por minuto na simulação, 100 % → 15 % da vida: Bispo 1 6,0 → 9,9; Bispo 2 9,1 → 17,1; Bispo 3 4,6 → 7,0; Bispo 4 7,8 → 12,1; Ganância 6,5 → 13,6. Antes (Mod 435): ultimate de chefe só abaixo de 50 % e no máximo 2 (limiares de chefe 60/25 → 50/20; Seis Selos idem; Extinção Orbital do Bispo 1 passa a exigir < 50 %; Devorador Lunar 40 %, uma vez; Ganância ≤ 45 %). Perseguição longe termina em salto (dash + pulo): Bispo 2 parado a 11 m por 28 s → 28 dashes, 2 cadeias dash→salto, 5 poderes. O diretor já acelerava poder/esgrima por fase (Mod 424) — agora com teste. Mod 436: medido nos 5 chefes com o herói reagindo (`--luta --reagir`): logo depois de levar golpe, ataque sai 41/44 vezes (as 3 restantes são postura quebrada, de propósito) e esquiva 41/41.
  "Eu quero que eles tenham IA muito inteligente, que eu já disse várias vezes. Eles sabem usar dash, podem usar vários dash pra recuar, pra avançar. Pode combar dash com jump e tal. [...] Eles sabem combar combos de esgrima com habilidade, poderes, sabem recuar pra usar poderes, avançar pra usar combate de esgrima. E quero que aplique isso em todos eles."
  "Não quero que eles fiquem usando uma habilidade de forma aleatória. Eles vão usando habilidade ali normalmente com esgrima, só que a partir que a vida dele vai baixando, eles vão começando a usar mais habilidade ou mais esgrima, mais poderes, ficar mais furiosos [...] E a ultimate de cada bispo, ela só pode ser utilizada quando o boss tem menos de 50% de vida ali, né? [...] E cada boss pode usar no máximo, no máximo ali entre duas vezes a ultimate"
  Arquivo central: `boss-director3d.js` (diretor de batalha do Mod 424). Pronto: teste do diretor: ultimate só < 50%,
  no máximo 2; frequência de poder sobe com a vida baixando; dash + pulo combinados.
- [x] **C5 · Mini-chefes de verdade** · M · médio — feito (Mod 445)
  - Corpo 1,42 a 1,58× o demônio comum, vida 3 a 3,7×, peças próprias (chifres, ombreiras, costas), selo no chão e barra de chefe. Nas cenas o corpo é o mesmo da luta.
  - Golpes novos por espécie, salto/combo aéreo, escudo, recuo e diretor de batalha (`miniboss3d.js`, `miniboss-info3d.js`, `miniboss-look3d.js`). O Líder da torre deixou a luta antiga.
  - Uma chave de treino antiga deixava os mini-chefes 2 e 3 sem nenhum poder no navegador; retirada.
  "o mini boss é tipo a evolução dos inimigos, dos demônios. Então o mini boss deve ter uma aparência de mini boss, né? Tipo, eu quero ele mais forte, maior, com mais vida, com mais ataques. Eu quero uma barra de vida igual dos bispos"
- [x] **C6 · Abertura: os Bispos e a Ganância contra os NPCs** · G · alto — feito (Mod 438). Bispos e Ganância intactos.
  - Menos soldados por luta: no máximo 5/6/6/6/8 ao mesmo tempo (antes 10/13/15/17/20).
  - Soldados com textura e rosto (`assets/loading/npc-guerreiro.glb`, derivado do morador Meshy do jogo: 0,77 MB, texturas de 512 px, só os clipes da luta). Três tropas (azul-aço, carmim, verde-musgo) com gibão, calça e botas na cor da tropa.
  - Equipamento modelado em `loading-gear3d.js`: espada de armas, lança com flâmula, escudo redondo pintado, elmo de nasal, chapéu de ferro, capuz de malha, cinto com bolsa e ombreiras nos líderes.
  - Reação visível: clarão e tranco no golpe; golpe pesado derruba e o soldado levanta (Arise); quem apara contra-ataca com investida; golpe de soldado que entra solta faísca no chefe, que se abala.
  - O chefe deixou de ficar parado batendo: chega do dash já golpeando, entra no corte a cada golpe, gira em volta da roda, troca de alvo com dash no meio da corrente, se reposiciona com dash e salta girando a arma.
  - Medido (`tools/qa/abertura-luta.mjs`): tempo parado do chefe 60–89 % → 12–21 %; saltos 0 → 0–2 por luta; quedas e levantadas 3–5 por luta; 60 fps na luta.
  "pra começar a abertura do jogo. É a batalha dos Bispo e da ganância contra os NPC tá muito horrível. Os NPCs estão sem textura nenhuma e muito feios. E as espadas dele também estão muito feias e genéricas. [...] Os inimigos, só que os inimigos parece que não estão fazendo nenhum. Eles levam o ataque, só que eles parecem que não estão fazendo nenhum e os inimigos não conseguem simplesmente bater de volta [...] os bispos eles só, literalmente fica parado batendo, usa um dash e fica parado batendo. Peço que você diminua a quantidade de NPCs pra cada bispo e pra ganância. [...] E eu quero uma batalha de verdade. É, pode colocar as texturas nos NPCs, as caras, etc. Só não coloca, só deixa assim os bispos, deixa a Ganância e o Bispo da maneira que está. [...] Quero ataques melhores, mais emoção ali. [...] jump melhor, dash bem usado e ataques que realmente fazem sentido [...] E não quero uma batalha genérica só movendo as mãos"
  Arquivos: `loading-battle3d.js`, `loading-cinematic3d.js`, `loading-waves3d.js`, `loading-kit3d.js`. **Não mexer** nos
  modelos dos Bispos e da Ganância. Pronto: poucos inimigos por Bispo, com textura, rosto, espada nova, reação e contra-ataque.
- [x] **C7 · Monstro de areia do deserto** · G · médio — feito (Mod 464).
  - Boca deformada: o rig girava duas metades de um anel e o lábio de baixo estava preso ao pescoço. Agora a boca redonda fecha por igual (`verme-rig3d.js`) e o corpo segue uma curva com o comprimento real, sem esticar.
  - Golpes, todos avisados na areia: salto de boca aberta que atravessa a duna, leva o herói e o joga para o alto; emboscada por baixo; mordida; cuspe de três blocos; cova que puxa para a boca.
  - Dá para bater: a barra de vida fica na tela, espada e magias acertam a pele, e a cabeça presa, cansada ou tombada sofre 50 % a mais.
  - Vêm 1, depois 2, depois 3. Prêmio em moedas e XP (em dobro na primeira vitória), registro no Arquivo e a conquista Senhor das Dunas. Quem cai volta onde a luta começou.
  "quando ele vem me atacar com a boca dele, a boca dele se deforma todinha pra me morder e tá me mordendo de forma estranha. [...] Uma animação onde ele vem me atacar, me morder, me jogar pro alto, ele vem me atacar com a boca aberta e atravessaria junto [...] ele vai e atravessa o chão porque a área do chão é areia [...] atualmente eu não consigo atacar ele, né? Ele não tem barra de vida [...] quero que coloque uma barra de vida nele, ataques novos nele e uma forma de eu conseguir atacar eles [...] Ele tem que gerar alguma recompensa [...] E em vez de vir só umas vezes, pode vir mais, mais dois, três e etc"
  Arquivos: `sandworm3d.js`, `MonstroDeAreia.glb`. Meshy não faz rig de não-humanoide: animar no Blender ou por código.
- [x] **C8 · Dragão Gaspar refeito** · G · alto — feito (Mod 439).
  - "Imagem antiga de demônio": era o sprite de reserva do Enemy1 (`Enemy1-sprite.png`) no alvo invisível do dragão; escondido na luta.
  - Pesos de skin calculados no Blender (calor dos ossos, `tools/dragao/pesos-blender.py` + `assar-pesos.mjs`) e gravados nos dois GLBs; malha e textura intactas.
  - Boca fechada em repouso (o modelo veio esculpido aberto); abre só no sopro, no rugido e na mordida.
  - Pose nova: batida de asa assimétrica, planar, asas dobradas como capa, passada das quatro patas, combo de garras alternando patas, mordida que recua e crava, agarrar com as garras à frente, agachar para decolar, patas no pouso, corpo que sobe com a asa.
  - Voa de verdade: 3–6 m pairando, voo alto a 13 m em voltas largas, descendo para atacar.
  - Fogo (o criador pediu; a identidade segue sendo o ouro): o sopro vira ouro em brasa, um jato com centenas de línguas de fogo que saem da boca e escorrem no chão. Acerta onde aparece, põe o herói em chamas (o dash apaga) e deixa brasas queimando 4,5 s antes de endurecerem em ouro que prende.
  - Brado da Cobrança (rugido que atordoa quem não rolou), agarrão (o rasante carrega o herói e arremessa) e riscos de luz nas garras.
  - As "batalhas na montanha" do mesmo depoimento já foram tratadas no B2 (Mod 431).
  "o dragão não tem praticamente animação nenhuma. O dragão tá com o corpo todo duro, as patas dele não se mexem, as asas dele nem se mexem, o corpo dele em si nem se mexe. [...] coloque ossos em todo o corpo dele ali. Eu quero as asas dele se mexendo, ele se mexendo todinho, a perna, a garra, tudo. E melhora os poderes dele [...] O dragão consegue me atacar com a garra, o dragão consegue me atacar com rabo, o dragão ali consegue cuspir fogo [...] também ter a habilidade de rugido."
  "ele tá com uma imagem, uma imagem bem antiga de um demônio que eu coloquei no jogo lá no primórdio dele [...] esse fogo do dragão tá uma bosta porque ele literalmente parece nem me acertar. Tá tudo cortado o fogo dele, não tem nada fluido e o fogo e a lava dele também não deixa nada de fogo no mapa. [...] tem que deixar o fogo lá queimando por alguns segundos no mapa e se me acertar tem que ficar queimando meu corpo também. E esse dragão também tem parece que tem um limite de altura, ele não consegue nem voar direito. [...] A boca do dragão fica aberta toda hora."
  Arquivos: `dragao-rig3d.js`, `dragao-boss3d.js`, `dragao-vfx3d.js`, `Dragao-4k.glb`. Rig de verdade no Blender
  (o rig atual é por código). Nota: a BÍBLIA dizia "nada de fogo"; o criador agora pede fogo e lava. Proposta: ouro
  derretido em brasa que queima, deixa chamas no chão e põe o herói em chamas (mantém a cobrança do ouro).
- [x] **C9 · Barras de vida dos chefes** · M · baixo — feito (Mod 442, `boss-bar3d.js`): moldura dourada com pontas em losango, caveira de chifres como emblema, rastro de dano dourado que segura e desce (lê quanto o golpe tirou), marcas de 25/50/75 % e tranco no golpe forte. Da metade para baixo: FÚRIA — barra de lava correndo, moldura em brasa pulsando, chamas subindo da vida que resta e olhos da caveira acesos; abaixo de 25 % tudo acelera e a caveira treme. Respeita "movimento reduzido".
  "dá uma turbinada, dá uma melhorada nessas barras de vida. Tá muito simples. Coloca algum efeito de caveira, sei lá, um efeito do boss. Coloca e quando a vida dele estiver pela metade, abaixando, coloca alguns efeitos de fogo, de fúria, de algo do tipo."

## ETAPA 4 · Personagens e NPCs
- [x] **D1 · NPCs sem repetição e sem animação bugada** · G · alto — feito (Mod 440): 10 pessoas diferentes repintadas no Meshy sobre as 4 bases (padeira, pescadora, camponesa, idosa; ferreiro, lavrador, mercador, idoso; aprendiz; florzinha), pele e esqueleto transferidos da base (`tools/npc/vestir-variacao.mjs`), 15 clipes da biblioteca do Meshy redirecionados para cada base (`tools/npc/redirecionar-clipes.mjs`, pacotes `NpcClipes-*.glb`): parado de verdade (Idle 3/7/9), conversar, escutar, concordar, colher, pegar do chão, sentar, cochilar, acenar. Fora o "inspecionar" contorcido, o parado congelado no meio do passo e o clipe "sem fôlego". Rodízio sem repetir em sequência; Eldória, Cinzária e Invernália (Mestra Chiyo, Eskil, pescador sentado no banquinho, gente da praça, estalajadeiro) sem clones do Npc-lod2. Créditos Meshy: 150 (10 retexturas, 1 rig, 15 animações).
  "tem muitos, muitos, muitos NPC tudo igual e com animação completamente bugada, bugada em um nível absurdo. [...] Quero que tire todos aqueles NPCs iguais, não quero nada repetido. Eu permito você gastar no máximo do máximo 200 a 300 créditos no meu Meshy e pode, e se for algum personagem, pode fazer animação na própria biblioteca do Meshy. Ou se você quiser mais controle, eu permito você usar o Blender ali também. [...] faz um NPC mulher, homem, criança e tenta evitar gastar muito crédito com eles [...] faz um cabelo de um, muda a roupa do outro pra só diferenciar o visual [...] quando fizer NPC, veja se tá tudo certinho, se a animação tá completamente certa."
  Arquivos: `eldoria-meshy-npcs.js`, `eldoria-npc-life.js`, `Npc*.glb`, `MulherNpc-otimizado.glb`, `CriancaNpc-otimizado.glb`.
  Plano: 3 bases (homem, mulher, criança) + variação de cabelo, roupa, cor e acessório por código/Blender.
- [x] **D2 · IA dos moradores** · M · médio — feito (Mod 441): o morador desvia (olha 1,6 m à frente e contorna o herói e os obstáculos), travado fica parado com o clipe parado (nunca anda no lugar), sem progresso desiste do ponto; o carregador para de verdade quando dá passagem, olha para o herói e conversa gesticulando (antes o passo seguia tocando parado, inclusive na conversa).
  "a IA dos NPC tá uma bosta, por exemplo no primeiro mapa, o NPC simplesmente faz coisas sem sentido, fica caminhando enquanto, caminhando parado, tipo o objeto na frente dele e ele caminha parado. Ou quando eu vou falar com ele, ele continua caminhando parado falando comigo [...] E só de eu parar na frente do NPC ele já fica caminhando parado, como se fosse um obstáculo."
  Arquivo: `eldoria-npc-life.js` (`createVillagerBrain`). Pronto: desvia, para quando bloqueado, fica parado e de frente ao conversar.
- [x] **D3 · Na conversa, um olha para o outro** · P · baixo — feito (Mod 441): ao abrir qualquer conversa, herói e morador em pé mais perto (ou o parceiro já conhecido) viram de frente; vale também para conversa de missão e cenas curtas sem enquadramento próprio.
  "quando eu falo com algum NPC, eu tenho que olhar pra ele, né? Ele tem que olhar pra mim, meu personagem tem que automaticamente virar pra ele, olhar pra ele. Só que [...] tem algumas cenas que mostram o personagem falando ao contrário de costas pro NPC e o NPC de costas pra mim."
  Arquivos: `eldoria-village-talk.js`, `cutscenes3d.js`.
- [x] **D4 · O pão no ombro do NPC** · P · baixo
  "Eu chego num ato 1, tem simplesmente um pedaço de pão no ombro do NPC, ele carregando por todo lado. Eu não consigo tancar isso."
  Feito (Mod 429): era o saco do carregador (`porterSack`, um elipsoide marrom no ombro). Saiu; ele continua a rota sem o saco.
- [x] **D5 · Anjo-guia (e a Mira) sem animações estranhas** · M · médio — feito (Mod 458)
  "o anjo guia tá uma bosta porque ele tá muito alto. Parece, sei lá, parece um japonês, um galã de novela e praticamente ele fica fazendo animações estranhas e aleatórias e exageradas, tipo eu tô conversando com ele de boa, aí do nada ele faz uma animação de ficar olhando pro lado exageradamente. [...] E o Cloud anterior ainda teve a audácia de colocar essa animação de ficar olhando pro lado exageradamente pra aquela NPC que vai morrer, que é a principal."
  Arquivos: `AnjoGuia396.glb`, `AnjoGuia-lod.glb`, `sandra-meshy3d.js`. Ajustar altura e trocar a animação de parado.
- [x] **D6 · Coliseu: arquibancada, fogos e lutadores** · G · médio — feito (Mod 455)
  "parece que eu tô lutando contra NPCs humanos. Aí quando vai ver na hora da batalha, simplesmente os NPC vai com aparência de demônio, se transforma em demônio lá do nada."
  "Tem vários NPCs bugado, estático, parado sem animação nenhuma em formatos completamente estranhos."
  "Tem vários tipos de fogo genérico com forma cilindro ali e as pessoas que estão no balcão são literalmente de forma geométrica ali também [...] Veja o que você pode fazer ali na arquibancada. [...] Eu só não quero, eu só não quero que esses NPCs ou demônios que fiquem no balcão fique travando o jogo"
  Arquivos: `coliseum3d.js`, `coliseum-build3d.js`, `act5-flow.js`. Plateia por instâncias com impostores (leve).
  Os contratados lutam como gente (BÍBLIA: quem perde vira ouro), sem virar demônio.
- [x] **D7 · Missão de seguir NPC → o NPC já espera no destino** · P · baixo
  "eu quero que você tire esse negócio de eu seguir o NPC pra chegar no lugar, porque isso tá muito ruim, porque o NPC demora demais pra correr [...] sempre que eu tiver uma missão dessa, eu peço que você teleporte o NPC até o lugar e fale a caminhada que eu devo ir sem o NPC ficar me guiando, só mostrando a bússola."
  Vale para todas as missões desse tipo (deserto e outras).

## ETAPA 5 · Mundo e exploração
- [x] **E1 · Fauna e objetos genéricos** · M · baixo — feito (Mod 454: bichos por região)
  "Veja também se tem algum objeto genérico, algum objeto que não faz sentido no mapa. Ou veja se o mapa está, tipo, vazio, não tem nenhum animal, não tem nada voando no ar, não tem nenhum animal ali, tipo um grilo, sei lá. E tente colocar no mapa, né? Mas não de forma exagerada, sem sentido."
  Arquivos: `fauna3d.js`, `eldoria-birds3d.js`, `Grilo.glb`, `Passaro*.glb` (reaproveitar).
- [x] **E2 · Grama** · M · médio — feito (Mod 453)
  "as grama aqui tá muito pontiaguda, tá muito estranha as grama. Vê se tem como melhorar essas grama do jogo"
  Arquivos: `eldoria-prologue-meadow.js` (`grassTuftGeometry`), `jornada-grass-light.js`.
- [x] **E3 · Visual das dimensões** · M · baixo — feito (Mod 454: as treze vistas; quatro refeitas)
  "Já aproveita pra conferir as dimensões, né? Veja se o visual da dimensão tá muito bonito, tá muito genérico. Tem algo faltando? A iluminação tá boa?"
- [x] **E4 · Cartas "voando" na torre** · P · baixo
  "corrige esse negócio aqui porque tem vários papéis voando em rotação ao redor da torre, tipo literalmente papéis. Que diabo que é isso que era pra ser isso?"
  (Pela BÍBLIA eram as cartas no vórtice da torre; o criador quer o ciclone do E5 no lugar.) Arquivo: `tower3d.js`.
- [x] **E5 · Ciclone girando no alto da torre** · M · médio — feito (Mod 468).
  "eu quero que você deixe aquele mini detalhe ali do furacão em rotação ali ao redor da torre lá no alto. Eu vou te mandar a referência."
- [x] **E6 · Lugar final do deserto (estátuas e portal)** · G · médio — feito (Mod 452), 80 de 100 créditos do Meshy
  "essas estatuas e tudo que esta la no deserto esta uma bosta e feio demais e meio desogarnizado peço que arrume e peço que faça uma estatua aterrorizante e sinistra nada generica no meu meshy junto com os outros objetos q ficaram feio e genericos use meu meshy autorizo no max 100 moeadas"
  "essa foto é lá do deserto, é na fase final, onde aparece a estátua lá, onde o jogador vai enfrentar os quatro príncipes novamente, onde é o destino final pra enfrentar a Ganância. [...] Eu queria usar de referência aquela animação do Shadow Fight quando ele abre o portal pro titã [...] uma animaçãozinha onde toma conta da tela. [...] pode tirar todos esses objetos 3D genéricos que estão ali naquele lugar"
  Arquivos: `desert-deep3d.js`, `act6-flow.js`.

## ETAPA 6 · Narrativa e progressão

**Decisão do criador sobre a Mira (17/12/2026):** "minha ideia seria que ganancia recusitasse ela por algum motivo ai vc profunda esa historia e quando ganancia morrer ela morre tbm". Proposta (entra no N1/N8): a Mira paga a página do herói no Ato VI e a esfera a leva. A Ganância não solta o que foi pago a ela: devolve a Mira viva, mas como coisa guardada, presa a ela. Na fase 3 a Mira luta ao lado do herói e do anjo sabendo que, se a Ganância cair, ela cai junto. Ela escolhe que a soltem. Quando a Ganância morre, a Mira vira luz. É o tema da galáxia (cuidado que não aceita soltar) na pessoa mais próxima do herói.
- [x] **N1 · Falas do jogo inteiro: naturais, sem exagero, com ritmo** · G · alto · aprovado em 19/12/2026 (`HISTORIA-PROPOSTA.md`). **Abertura + Ato I: feito (Mod 446). Atos II e III: feito (Mod 447). Atos IV e V: feito (Mod 448). Atos VI e VII: feito (Mod 449), com a volta e a despedida da Mira.**
  "eu tô achando essa história muito, muito, muito genérica e muito superficial e muito tipo exagerada. Por exemplo, do nada no início do jogo, eu tô achando também tá muito acelerada, tipo do nada aparecem os NPC com a skin tudo igual. Aí acontece algum ataque ali. Aí você fala que vai segurar a mão do NPC, etc. Aí fala que ele morreu, tipo as fala tá muito curta, exagerada demais. Queria que você mudasse isso de todo, em todo o jogo [...] queria falas mais normais, menos exageradas, que fazem sentido, mais simples ou que causem mais emoções. Aí você pesquisa certinho a linguagem de outros jogos"
  "se você quiser remodelar a história por completa, fazer, pode fazer tudo que você quiser. Só eu quero uma história melhor, sem exagerada"
  Pesquisa: diálogo de Witcher 3 (subtexto, gente comum), Genshin (ritmo de cena). Mantém nomes dos Bispos (memória).
  Antes de reescrever: proposta curta por ato em `docs/galaxia1/HISTORIA-PROPOSTA.md` para o criador aprovar.
- [x] **N2 · Mostrar mais: flashbacks dos Bispos e o mundo da Ganância** · G · médio — feito (Mod 465).
  "eu queria que você mostrasse mais a história do jogo, mostrasse a história do bispo, das flashback, mostrasse mais como é que é o mundo aí, o mundo da ganância."
- [x] **N3 · Falas de luta dos Bispos e da Ganância** (os quatro Bispos e a Ganância, nas duas formas, prontos) · M · baixo
  "lá no Bispo 1, por exemplo, no Bispo 1, ele fica repetindo sempre a mesma coisa, tipo, é só isso que você tem a fazer? Só tem isso? E fica repetindo essas frases genéricas, mesmo se eu atacar ele já fala isso. Então melhora a falas do bispo e só o Bispo 1 que tem falas, os outros nem têm. Coloque mais profundidade nesses bispos, tipo uma conversa melhor."
  Arquivo: `boss-taunts3d.js`. Falas por situação (abertura, fase, ultimate, herói ferido, queda), sem repetir.
- [x] **N4 · Missões com propósito** · G · médio — feito (Mod 451 e Mod 466). Revisão missão a missão em `docs/galaxia1/auditoria/MISSOES.md`.
  Mesmo texto do A2. Corrigir os trechos sem objetivo, as missões chatas e as fáceis demais achados na jornada real.
- [x] **N5 · Progressão: nível, mana, vida, poderes e espadas** · G · alto — feito (Mod 445)
  - Mana máxima cresce com o nível (100 → 166). Aviso de nível com vida, mana, dano e próximo poder. Cartão de poder/espada liberado e setinha LOJA (tecla L), só fora de luta, conversa e cena; a volta é no mesmo lugar (`unlock3d.js`).
  - Loja com COMO USAR em cada item. Recompensa própria por inimigo: Demônios 3 e 4, mini-chefes e o Líder pagavam como um Seguidor.
  - Corrigido: Quantum, Espada do Círculo e as três Palavras novas sumiam ao recarregar o jogo depois de compradas.
  "O jogador começa a jornada ali só com a espada e a esgrima dele. Aí a partir que ele vai evoluindo, ele vai alcançando níveis. Quando ele chega, tipo, em certo nívels, ele desbloqueia poderes. Aí desbloqueando os poderes ele pode comprar com o dinheiro que ele conseguiu [...] cada poder ele é desbloqueado em um certo nível e cada espada também é desbloqueada em um certo nível. Aí eu quero tipo que apareça, né? Que ele pode comprar novo poder, que ele desbloqueou novo poder, nova conquista ali. Aí tipo aparece uma setinha pra ele teleportar lá pra loja. Aí na loja lá ensina direitinho como é que funcionam os poderes [...] E a partir que o nível dele vai aumentando, ele vai ficando com mais mana, com mais vida, tudo balanceado."
  Arquivos: `progression3d.js`, `powers3d.js`, `skills3d.js`, `shop-demo3d.js`.
- [x] **N6 · Loja num lugar próprio, com a Mira** · G · médio — feito (Mod 470). Quando a Mira não pode estar lá, quem atende é a Socorro, de Cinzária.
  "Eu não quero essa loja de equipamento na minha opinião, eu não prefiro que coloque essa loja de equipamento na cidade 1. Prefiro que você coloque em um lugar próprio pra essa loja [...] Nessa loja vai ter tipo aquela mulher lá de cabelo vermelho que tá no nosso jogo. [...] Eu quero tipo ela como recepcionista. Tipo ela vende as espadas pra mim, vende poderes [...] melhore o visual dessa loja. Tá muito genérica. Coloque mais cores, mais VFX, mais bonita [...] E não quero nada de ícones genéricos em nossa espada, em ícones genéricos em nossos poderes."
  Arquivos: `shop-demo3d.js`, `shop-icons3d.js`.
- [x] **N7 · Balanceamento geral** · G · médio (no fim da etapa 3, revisado na 8)
  "já quero que você já vá aplicando o balanceamento, né? Tipo, o balanceamento de tudo, tipo quanto de vida os bosses vai ter, quanto de vida que os demônios vai ter, quanto de vida que eu vou ter. Qual será meu dano, o dano dos meus poderes."
  "na batalha contra os bispos, eu não quero nada de vida pouca pra eles não, viu? Eu quero uma vida realmente muito grande, absurda ali"
  "Não quero nada fácil demais e nada impossível demais."
  Pronto: tabela única de números em `docs/galaxia1/BALANCEAMENTO.md` + teste que confere o código contra ela.
  Feito no Mod 472.
- [ ] **N8 · Ganância fase 3: herói + Anjo + Mira** · G · alto
  "quando ele chegasse na fase 3, que é a fase mais forte da ganância, eu queria que o anjo guia e aquela mulher de cabelo vermelho, que é uma das principais do jogo, eu queria que juntasse nós três pra batalhar contra a ganância [...] eu quero poderes próprios pra eles. Por exemplo, o anjo guia, quero poderes próprios pro anjo guia. Quero poderes próprios pra aquela mulher de cabelo vermelho, tudo de acordo com a identidade deles. Você pode fazer uma arma de personalidade própria pra eles. [...] a arma daquela menina estivesse pegando fogo, porque o cabelo dela é vermelho"
  Arquivos: `greed-runtime3d.js`, `sandra-ally-vfx3d.js`, `sandra-meshy3d.js`. Gasto possível: 2 armas no Meshy.

## ETAPA 7 · VFX, habilidades e apresentação
- [x] **G1 · Bispo 1: o poder inspirado no Saber** · M · médio — feito (Mod 459)
  "Aquele poder dele que foi inspirado em Fate de Saber, eu não tô achando muito bom. Tenta dar uma melhorada nele porque ele tá meio genérico, feito de fumaça, não tá muito fluido, não tem muita animação boa."
- [x] **G2 · Bispo 2: poderes com fumaça** · M · médio — feito (Mod 459)
  "veja se os poderes deles não estão muito genéricos com efeito de fumaça, é muito simples. Aí pra você dar uma melhorada"
- [x] **G3 · Bispo 3: a onda de choque do giro** · P · baixo
  "Tem um ataque onde ele gira e causa uma onda de choque, correto? Só que essa onda de choque tá muito exagerada, tipo ela aparece três vezes seguidas, algo do tipo. Corrija isso pra nós, deixe melhor, menos genérica"
  Feito (Mod 429): a Sentença Omnidirecional (`zarkhael-circular-sword3d.js`) detonava 3 vezes; agora 1. A parede da onda caiu de 3,3 m para ~1 m, rente ao chão. O visual da onda (anel + parede) foi refeito na Mod 459: crista de labaredas de ~2 m, rasgada, com eco violeta. Sem distorção da tela.
- [x] **G4 · Alcance das ultimates** · P · baixo
  "Eu quero que você aumente também o alcance da ultimate do Bispo 1. A ultimate do Bispo 2 e a ultimate do Bispo 3. A ultimate da ganância não precisa porque já tá muito grande. Mas a do Bispo 4 veja se não tá muito grande, se não tiver bem pequena também o alcance da ultimate, você pode aumentar também."
  Feito (Mod 429): Extinção Orbital 15 → 19 m (domo 6 → 7,6); Juízo da Espada Cósmica 6,5 → 10 m (o aviso no chão acompanha); Seis Selos com 15% da arena segura (antes 20%); Devorador Lunar 4,2 → 6,5 m (era pequeno). Conferir no jogo se a faixa segura dos Seis Selos cabe dentro das paredes da arena.
- [x] **G5 · Ganância: sóis mais rápidos** · P · baixo
  "esses poderes estão muito lentos, eles estão vindo pra mim de forma muito lenta. Aí fica muito fácil pro jogador desviar facilmente. Aumente muito a velocidade desse poder, mas de forma balanceada, que não seja impossível também de escapar, mas que seja muito difícil de escapar"
  Feito (Mod 428): 13 → 30 m/s, intervalo entre sóis 0,42 → 0,3 s, antecipação da mira menor (o aviso no chão continua). Testar a sensação no jogo no C4.
- [x] **G6 · Ganância: voo e pouso** · M · médio — feito (Mod 456)
  "a ganância tá voando de maneira muito estranha, muito errada. E quando a ganância, ela pousa, ela pousa ao contrário, tipo de cabeça pra baixo. [...] Quero animações realmente boas de voo"
- [x] **G7 · Ganância: o raio da boca do monstro (supernova)** · M · médio — feito (Mod 456)
  "Tem um poder que sai da boca dele, correto? Esse poder, ele tá muito, muito, muito genérico. A explosão dele tá muito genérica. E esse poder tá vindo muito lento também. Eu quero que ele venha mais rápido e coloque esse poder com a explosão melhor, tipo uma explosão de uma estrela, uma supernova [...] Eu não quero de jeito nenhum uma explosão cilíndrica, uma explosão com forma geométrica, uma explosão pontiaguda, explosão efeito fumaça sem núcleo."
- [x] **G8 · Ganância: o raio contínuo não empurra** · P · baixo
  "esse ataque é contínuo. Se ele me acertar e me tacar pra longe, não faz sentido porque ele é contínuo, ele é constante esse ataque. [...] Então esse ataque não pode me jogar pra longe"
  Feito (Mod 428): é o feixe dos Selos do Juízo (`greed-arcana3d.js`). Primeiro toque, satélites, explosão no ponto e pulsos sem empurrão; só a detonação final empurra de leve (0,45).
- [x] **G9 · Ganância: um corpo por vez entre as fases** · P · médio
  "quando eu mato a galáxia 1, o corpo dela cai no chão, enquanto o corpo dela tá no chão morto, já aparece a ganância 2. Isso não pode de jeito nenhum [...] Primeiramente tem que aparecer o corpo da ganância 1, tipo sendo evaporizado, ele desaparece e depois aparece o corpo novo da ganância 2. A mesma coisa na fase 3."
  (O criador escreveu "galáxia 1" querendo dizer Ganância 1.)
  Feito (Mod 430): entre a fase I e a II entrou o estágio `vanish` (2,5 s): o corpo caído vira cinza (`cinzas3d.js`, variante boss) e só depois o corpo alado surge. A fase III já era o mesmo corpo da II crescendo (chifres e asas), então ali não há dois corpos. Testado na simulação; no navegador a luta de teste não ficou enquadrada para a foto, conferir no C4.
- [x] **G10 · Ganância: fim da transformação da fase 3** · M · médio — feito (Mod 456)
  "quando acaba a transformação, tipo, quebra tipo um cilindro, quebra uns efeitos de, parece um cilindro de forma geométrica com um efeito pontiagudo, todo genérico. Eu quero tirar isso, ou melhor isso."
- [x] **G11 · Ganância: ultimate inspirada no Atomic do Shadow** · G · alto — feito (Mod 457)
  "quando ele usa essa ultimate, ele praticamente fica parado batendo com a espada. Ele fica parado batendo com a espada. Depois ele lança o poder lá em cima. Aí, por algum motivo específico a espada dele vai junto com o poder lá em cima. Depois disso ele faz o Ion Atomic e simplesmente, tipo, a animação demora muito. [...] A animação fica completamente parada. Então quero que você melhore isso 100%, mil vezes melhor. Pesquisa a referência [...] estuda bem, analisa bastante e depois disso aplique em nosso jogo."
  Arquivos: `greed-ultimate-*.js`.
- [x] **G12 · Aura dos demônios do Coliseu** · M · médio — feito (Mod 455)
  "Eles estão com uma aura que eu pedi dois meses atrás pra ser usada de referência só é RNG do Roblox. Só que essa aura ficou uma bosta e muito exagerada. Eu peço que tire isso do meu jogo e tente colocar uma aura melhor [...] coloque tipo uma aura levemente com efeitos fluidos, nada de forma geométrica ou genérico."
- [x] **G13 · Herói: Juízo (asas, braço e buraco negro)** · G · alto — feito (Mod 457)
  "quando eu aperto nessa habilidade, eu crio quatro asas, só que essas asas não estão combinando com meu corpo. Essas asas estão muito genéricas, muito feias e parece que meu braço ele encolhe, meu braço desaparece. [...] Veja se você não consegue reaproveitar outras asas, outros modelos 3D que já existem em meu jogo"
  "quando eu taco esse Black Hole no inimigo, o Black Hole fica pequeno do nada. Ele fica muito pequeno e ele vai todo duro, todo sem jeito pra cima do inimigo. [...] Deixa ele maior quando ele for atacar no inimigo [...] Em questão da explosão, ela está completamente sem impacto nenhum e sem efeito nenhum. [...] Use de referência a explosão do sol. Use de referência a explosão de um black hole real ali. [...] Pega uma explosão de supernova"
  Arquivos: `prota-blackhole-vfx3d.js`, `AsasAnjo-juizo-lod.glb` (e `Asas.glb`, `GananciaAsas2.glb` como opção).
- [x] **G14 · Herói: Fênix (ataque 3)** · M · médio — feito (Mod 458)
  "peço que você melhore muito mais, porque essa fênix está muito feia e muito genérica. Peço que você, se quiser, pode fazer o modelo 3D, modelo 3D lá no Mesh de uma fênix, colocar umas efeitos de fogo nela [...] Eu acho que no Mesh já tem o modelo de uma fênix já. Então eu recomendo você já reutilizar essa fênix que já existe."
  Primeiro procurar a fênix na conta Meshy (`list_tasks`) antes de gastar. Arquivos: `celestial-phoenix*.js`.
- [x] **G15 · Herói: Estrelas (ataque 2)** · M · médio — feito (Mod 458)
  "esse ataque, agora o ataque 2 ali, estrelas, ele está muito genérico, muito simples, sem graça. Peço que você melhore ele, coloque mais impacto nelas"
  Arquivos: `celestial-starfall*.js`.
- [x] **G16 · Herói: Espada (magia 1) e o design da arma** · P · baixo
  "A magia 1, espada. Eu gostei bastante, mas se tiver alguma forma de melhorar mais ainda eu aceito. E peço que você mude ali o [...] design da arma. Coloca um design que realmente combine com essas espadas"
- [x] **G17 · Herói: o poder do dragão** · M · médio — feito (Mod 458)
  "Esse poder do dragão, ele tá horrível, muito feio. Eu peço que você faça um dragão 3D lá no Mesh. Ou se tiver, pode aproveitar o que já tem e deixa esse dragão pegando fogo [...] substitua esse dragão genérico que está ali na skill atualmente por esse dragão 3D real pegando fogo"
  Proposta econômica: reaproveitar o dragão já rigado do C8 (zero moedas), com fogo. Arquivos: `skill-judgment-dragon*.js`, `vfx-dragon-model3d.js`.
- [x] **G18 · Cartões de batalha** · M · baixo — feito (Mod 453)
  "as fotos dos Bispo e da ganância estão completamente desatualizadas. Tô com foto tipo antiga lá do primórdio dos primórdios do jogo. Quero que coloque a mais recente uma foto deles, nítida [...] Quero que melhore os cartões de batalha deles. Tenta colocar, tipo, sei lá, algo melhor, uns efeitos visuais melhor, um cartão melhor, mais bonito. E as falas do Bispo e da Ganância, veja se não tá muito genérica"
  Fotos novas renderizadas dos modelos atuais no jogo.
- [x] **G19 · HUD: missão e dinheiro colados** · P · baixo
  "a missão ali, tipo Ato 2, a brasa, tipo tá muito colada em cima do, literalmente muito colada ali no ícone do personagem. E o dinheiro também, o dinheiro tá muito colado ali nas vidas do jogador [...] E veja se esse visual, esse design realmente tá bom, tipo, dá uma melhorada mais, uma turbinada nele"
  Arquivos: `hearts3d.js`, HUD em `mundo-3d-prototype.html`.
- [x] **G20 · Menus: loja, pausa e botões** · M · baixo — feito (Mod 453: pausa; a loja já tinha sido refeita)
  "Quero também que você melhore um pouco o visual dos buttons do jogo, por exemplo, o visual da loja, o visual de pausar o jogo, do mapa."
- [x] **G21 · Mapa** · M · médio — feito (Mod 453)
  "Melhora esse mapa, que esse mapa tá muito ruim. Tenta pesquisar referência de mapa e melhore ele, por favor."
  Arquivo: `map3d.js`. Liga com B13 (viagem rápida pelo mapa).
- [x] **G22 · Bússola no lugar da seta e do círculo amarelo** · M · baixo — feito (Mod 450)
  "peço que você melhore essa setinha também, essa seta de guiar o jogador pra próxima missão, pro próximo destino. Coloque tipo uma bússola que seria melhor pra guiar o jogador, porque tá muito ruim essa setinha, esse círculo no chão amarelo indicando"
- [x] **G23 · As 4 espadas do jogador** · G · alto — feito (Mod 467)
  "O jogador até o final da jornada vai ter três a quatro espadas. [...] Eu vou mandar modelo de quatro espadas. Você vai fazer essas quatro espadas no meu jogo e cada espada que o jogador equipar vai ter um esquema diferente. [...] cada espada vai ter um VFX próprio e vai ter uma esgrima própria. [...] com ataque diferente, combos diferentes, animações diferentes"
  Gasto previsto: 4 modelos no Meshy. Depende de C1 (base do combate) e N5 (nível de cada espada).

## ETAPA 8 · Balanceamento final
- [~] **H1** · (Mod 495, 28/12/2026, só no PC: na partida do zero ao fim o bando dos Atos III a V tirava 1 a 8% da vida por luta; o golpe dele subiu. VORGAZHEK, ZAR'KHAEL e VÉRAXION recuperam 12% quando o herói cai. A seta da missão aponta para o inimigo que ficou longe, que parava a história no Ato VI. Jogado, números em `BALANCEAMENTO.md`. Falta: ver o ZAR'KHAEL até o fim, a Ganância e os chefes com o herói em níveis diferentes.) Revisar N7 com a jornada real: vida, dano, mana, recompensas e o nível de cada poder e espada. Testar as
- [~] **Viagem do Ato III** · (Mod 496, 28/12/2026, só no PC, `viagem3d.js`.) Na estrada o galope vai de 13,6 a 16,2 m/s, o cavalo acompanha a curva para quem só segura para a frente, e há seis conversas curtas do herói com o cavalo nos vazios. Medido com o piloto, uma partida de cada: do começo da estrada à Escada do Sol eram 778 s e agora são 806 s. Sem contar as lutas, caiu de 662 s para 627 s; as sete lutas subiram de 116 s para 179 s. **A viagem ainda não encurtou.** Para encurtar de verdade falta decidir com o criador: atalho, menos estrada ou menos lutas de bandido (os demônios ficam).
  lutas dos chefes em níveis diferentes.

## ETAPA 8b · Pedidos depois do prompt (17/12/2026)
- [ ] **W1 · Água com profundidade** · M · médio — o criador lembrou (17/12): há outras águas espalhadas pelo mapa além das de Eldória; revisar todas quando voltar a este item. Parcial (Mod 431): rio e lago de Eldória com perfil de leito, absorção pela profundidade, leito e cáusticas no raso, espuma de margem fina; rio da jornada escurece no canal. Falta: rio da jornada tem só ~0,55 m de lâmina (decidir se vira nadável) e ver os lagos de Sakura.
  "as aguas estao muito superficial e tou achando que essas aguas que estao pelo mapa sao falsas pq nao tem profundidade ajeita isso ai depois"
  Rios, lagos e poços parecem uma lâmina pintada. Pesquisa: Genshin/Wuthering Waves (cor por profundidade, borda de espuma, refração do fundo, leito escuro). Pronto: dá para ver que a água é funda no meio e rasa na margem, sem custo alto no celular.
- [x] **W2 · Gráfico automático/baixo fica "chiado"** · M · alto — Mod 431: MSAA ligado; resolução acompanha a densidade da tela (celular DPR 3 deixa de desenhar 19–37% da tela); GPU forte começa no nível 4; carregamento dos primeiros 12 s não derruba o nível; Baixo 56%→72%; sombra do automático por nível.
  "redenrize mapa sem destruir a qualidade do game e concerta esse grafico ai testei em alguns aparelhos forte incluindo nootbook qunado grafico fica no automatico ou no baixo a qualidade fica shiada"
  Em aparelho forte o modo automático não deveria cair para baixo; e o baixo não pode ficar serrilhado/granulado (resolução interna, sombras, antisserrilhado). Pronto: automático escolhe alto em máquina boa; baixo fica limpo; capturas antes/depois.

## ETAPA 9 · Testes completos e relatório
- [ ] **Z1** · Suíte inteira, jornada completa sem ADM (tempo real), FPS no PC e no celular.
- [ ] **Z2** · Relatório final de 13 pontos em `docs/galaxia1/RELATORIO-FINAL.md` e a opinião honesta: pronto para
  lançar ou não.

## Extras propostos pelo Claude (fora da lista, com motivo)
- (vão entrando aqui conforme a auditoria A1/A2 achar coisas. Cada extra diz o porquê.)
- [x] **X1 · Achados da varredura A1 (Mod 431)** · Mod 463 — encontros da ponte da jornada inteiros acima do barranco, pedra grande fora da estrada da serra, postes de luz da vila e ossadas do deserto com massa. Buraco no chão entre o castelo e a vila fechado. Conferidos e sem defeito: troncos do cinturão (o que passava eram as raízes aéreas finas da figueira), céu por baixo do horizonte na origem da carroça (o detector via a cúpula do céu) e pedrinhas enterradas do Dojo (não aparecem). Detector refinado para pinheiro com galhos até o chão.

---

## Gastos de Meshy deste ciclo (limite: 300)
| Data | Item | O quê | Moedas | Total |
|---|---|---|---|---|
| — | — | nada gasto ainda | 0 | 0 |

## Log
- 17/12/2026: fila criada a partir do prompt semifinal. Nenhum código mudou.
- 17/12/2026: o criador decidiu a Mira (ressuscitada pela Ganância, morre com ela) e liberou: sem link a cada entrega e seguir sem esperar o CI ficar verde (se ficar vermelho, corrigir).
- 17/12/2026: Mod 427 — B9, B15, B16, B17.
- 17/12/2026: Mod 428 — B5, B6, G5, G8.
- 17/12/2026: Mod 429 — G3, G4, D4.
- 17/12/2026: Mod 430 — G9. Visto no teste da dimensão: o cartão VS ainda usa as fotos antigas (G18).
- 17/12/2026: Mod 431 — A1 (ferramenta de varredura), B2, W2; B1 e W1 parciais. Criador pediu W1/W2 no meio do trabalho.
- 17/12/2026: Mod 433 — B4 e B8.
- 17/12/2026: Mod 436 — testes próprios em luta real e ajustes (Ganância colada, aproximação do golpe do chefe, combo aéreo com alvo suspenso).
- 19/12/2026: Mod 445 — C4, C5 e N5 na mesma rodada.
- 19/12/2026: Mod 449 — N1, parte 4 (Atos VI e VII) e N3 da Ganância. A Mira aceita ir no lugar do herói para abrir a casa
  por dentro, volta presa por um fio de ouro, solta a Lira e a Bia, luta na última forma e vira luz quando a Ganância cai.
  A Bia está em Eldória e o herói conta a ela a verdade sobre o Caetano.
  Achados jogando e corrigidos: a última fala dos quatro Bispos na revanche não tocava; na cena da estátua a câmera ia para
  uma floresta a 3 km enquanto a Ganância falava; na voz do portal a tela ficava preta; a Ganância caía e reaparecia de pé na
  primeira forma; a cena inteira do Gaspar era pulada se o modelo dele demorasse; o dragão morria em pé; a lona da banca
  tampava a Lira; a Mira saía andando no meio da própria fala na árvore; objetivo errado durante a luta final; botões do painel
  de revanche espremidos; a provocação da luta ficava por cima da última fala.
- 19/12/2026: Mod 448 — N1, parte 3 (Atos IV e V) e N3 do VÉRAXION. O jogador segue a pista da Lira do começo ao fim: ela
  dormiu no Posto, ficou quatro dias na torre e passou pela porta do leste do Coliseu. Cada demônio da torre é uma pessoa da
  fila (o do 2º andar é o Joaquim da Celeste).
  Achados jogando e corrigidos: na torre o herói conversava a 14 m, com o portal no meio; as cartas não voavam quando a torre
  caía (só poeira); a voz do VÉRAXION vinha com a tela preta; na mesa do Editor e no portão a câmera mostrava pano e muralha;
  na arena os contratados eram um ponto a 16 m; o Editor falava sem estar lá; "ele tá de pé, e eu também" sem a sombra na
  tela; conversas da Via e da festa a 8,8 m; quem continuava o jogo salvo via a conversa com o inimigo invisível (Ivo). Também: teste da água com espera de 60 s e teste de som sem tempo fixo.
- 19/12/2026: Mod 447 — N1, parte 2 (Atos II e III) e N3 do VORGAZHEK e do ZAR'KHAEL. Objetivos na tela dizem o motivo.
  Achados jogando e corrigidos: a cena da queda do VORGAZHEK não tocava desde que ele passou a lutar na esquadra; a Mira
  sumia na primeira fala das duas conversas de estrada e aparecia duas vezes no amanhecer; os Cobradores falavam antes de
  existir; o povo da Escada do Sol estava enterrado (agora de joelhos, em cima do degrau, com a própria roupa); a câmera
  ia parar a 400 m nas falas do herói na sala das velas. Também: o Bispo caído agora fica no chão
  enquanto fala e vira cinza no fim; o congelamento do Capataz do Gelo travava o desenho de vários quadros; a câmera de
  duelo brigava com a da conversa. As conversas fora das cenas agora têm câmera por cima do ombro.
- 19/12/2026: Mod 446 — N1, parte 1 (abertura jogável com a Lira + Ato I), falas de luta do VHAZRAEL (N3) e missões da
  vila com motivo (N4). Jogando, apareceram e foram corrigidos: a manhã do Ato I que nunca nascia, a Mira do Ato III que não
  ia embora, o Edrik que falava sem aparecer no celeiro, e Cobradores chamados de "bandidos". No Marco, os devedores agora
  são gente da vila (eram clones do bandido) e o Edrik de ouro fica sentado na estrada. A3 e DASH do GitHub esperam o
  desenho por software, mais lento desde o gráfico sem chiado (Mod 431).
- **Visto jogando, para a próxima parte do N1:** Ato III, amanhecer na escada: moradores enterrados nos degraus, o Leif
  quase todo, e duas Miras na mesma cena; Ato VII, cena da metade: câmera por cima da lona da banca; gruta do Guardião:
  cristal pode ficar entre a câmera e o herói.
- 18/12/2026: Mod 444 — B3, B7, C2 e C3 na mesma rodada.
- 18/12/2026: Mod 443 — C1: golpe sem travar o quadro do acerto; HUD mostra a tecla real do golpe.
- 18/12/2026: Mod 442 — C9: barra de chefe com caveira, rastro de dano e fúria em chamas.
- 18/12/2026: Mod 441 — D2/D3: moradores desviam e não andam no lugar; conversa de frente.
- 18/12/2026: Mod 440 — D1: NPCs sem repetição (10 variações Meshy) e com clipes da biblioteca; 150 créditos.
- 18/12/2026: Mod 439 — C8: Gaspar com pesos do Blender, pose viva, voo alto, fogo de ouro que queima, brado e agarrão.
- 17/12/2026: Mod 438 — C6: abertura com soldados texturizados e equipados, poucos por chefe, reação/queda/contra-ataque, chefe em movimento.
- 17/12/2026: Mod 437 — C2 parcial: diretor dos Demônios 1–4 (sequências, recuo + poder, perseguição com dash, revezamento no grupo), medido em luta real.
- 17/12/2026: Mod 435 — C4 parcial (ultimate < 50 % e no máx. 2; dash + pulo).
- 17/12/2026: Mod 434 — C1 parcial (combo aéreo de verdade, tranco do inimigo).
- 17/12/2026: Mod 432 — B3 parcial (golpe de chefe que encosta agora dá dano); ferramenta `tools/qa/golpes-chefes.cjs`.
- 21/12/2026: Mod 463 — B1 e X1. Arenas de Zar'khael (raio 42), Véraxion (salão inteiro, 67 × 101 m) e Ganância (raio 40) com limite visível; a visão dos chefes acompanha o tamanho. Robô andou as rotas da bússola dos sete atos com a colisão do herói: 18 pontos em que ela mandava contra casa, fonte, pedra, barco ou mureta viraram caminho livre. Em Cinzária a rota do vulcão entrava numa casa e agora sai pelas ruelas. Fechado um buraco no chão de neve entre o castelo e a vila (a malha da Estrada das Cartas começava 28 m depois do recorte).
- 22/12/2026: Mod 464 — C7. O Monstro de Areia virou luta. Um robô jogou a luta com um e com três vermes: esquiva, bate, vence, recebe o prêmio e, quando cai, volta onde a luta começou.
- 27/12/2026: Mod 479 — U1. Loja, inventário, missões e configurações abrem na tela de planetas. Tela de missões nova (`missoes3d.js`). Mapa: todo lugar descoberto vira ponto de viagem, com botão LOJA; saíram os pontos de clicar e os 10 corações. Tela cheia no soltar do dedo, sem aproximar com toques, e volta sozinha se a placa cair (`aparelho3d.js`). Corrigido no teste: fechar um painel apertava o botão de trás. Testado no jogo deitado e em pé, com viagem conferida para todos os lugares do mapa.
- 22/12/2026: Mod 470 — R4/N6. A loja saiu de Eldória e virou o **Relicário**, uma capela na mata com trilha própria, toldo, vitral e varal de páginas (`loja-cena3d.js`). A Mira atende no balcão, a espada escolhida aparece em 3D na vitrine e cada compra queima uma página de dívida com o nome de quem ficou livre. Falas por ato, por item, por compra, por falta de moeda ou de nível (`loja-mira3d.js`). Antes da gaiola só há um bilhete; nos Atos IV e V, e depois que a Ganância leva a Mira, atende a Socorro. A sala de teste ganhou cor (estandartes, lanternas, braseiros). Pesquisa: mercadores que ficam na memória (Resident Evil 4 e Village, God of War) mudam a fala com o progresso. Testado no jogo pelo computador, também em tela de celular em pé e deitado: andar até a porta, entrar, comprar, falta de moeda e de nível, testar espada, conversar, sair, noite; 60 quadros por segundo no PC. Celular de verdade não foi testado.
- 22/12/2026: Mod 469 — R3. As chapas brancas (`Asas.glb`) saíram do céu e do Aethraziel; entraram as asas de penas com 16 ossos que o projeto já tinha (`asas-juizo3d.js`), que dobram, batem e se desfazem pena por pena. **Voo:** valeu a pena, com limites. Pesquisa: planador do Genshin, voo do Wuthering Waves 2.0 (chega no meio da história, subir gasta mais) e a crítica ao voo livre que pula o conteúdo. Regras em `voo3d.js`: 5 s grátis, depois 1,3 de mana por segundo (2,4 correndo) e 2,6 por batida, teto de 32 m, não abre com inimigo a menos de 42 m, nem em lugar fechado, nem no Coliseu até o fim do Ato V, nem no deserto fundo até o Ato VII. Muralha, encosta e portão da história seguram em qualquer altura. Testado jogando no PC: três toques no pulo, planeio, mergulho, mana acabando, pouso, lago, abismo, cena no meio do voo, inimigo chegando e um robô voando em várias regiões (55 a 60 quadros por segundo, nenhuma queda por baixo do chão). Celular de verdade não foi testado.
- 22/12/2026: Mod 468 — R2/E5. Ciclone de nuvem com raios no alto da torre, também visto de longe na estrada (`ciclone3d.js`). Vórtice único dos poderes (`vortice3d.js`): Portais e Ruptura refeitos, redemoinhos do Demônio 2 sem o recorte chapado. O dragão já usava o modelo 3D da casa e ficou. Poder novo: Olho da Tempestade, o único que puxa o grupo para o meio (chefe leva o dano e não é puxado). A Espada do Círculo estava à venda e não fazia nada: agora sobe do chão quando a fênix cai (+60). Dano medido no jogo no nível 1: Cerco 70, Ruptura 100, Tempestade 116 em cada um, Portais 156, Fênix 169, Estrelas 240 (alvo parado), Dragão 240, Juízo 340; uma barra cheia de mana nunca derruba sozinha o Bispo com menos vida (teste `poderes-mod468`).
- 22/12/2026: Mod 467 — R1/G23. Quatro espadas esculpidas a partir das referências, sem gastar crédito de Meshy nem Tripo (o gerador gratuito estava sem cota; `tools/espadas/` recria os arquivos). Cada uma tem combo de chão, corrida, dash, ar e descida (`repertorio-espadas3d.js`), rito, efeitos (`espadas-vfx3d.js`), som e ícone próprios. Medido jogando contra o alvo de treino, dano por segundo: Chamado 66, Dívida 81, Asa 84, Presa 98, Sol 126; 60 quadros por segundo no PC. Celular de verdade não foi testado.
- 22/12/2026: Mod 466 — N4. Quatro lutas longas que eram só "derrote N demônios" ganharam uma coisa a fazer no meio (`proposito-flow.js`, `proposito3d.js`): velas que levantam os Cobradores na galeria do vulcão, moradores acorrentados na praça da Invernália, a mala 1.204 do Joaquim no 2º piso da torre e as cartas lidas em voz alta no 4º. A bússola aponta o que falta e a praça só segue quando todo mundo está solto.
- 22/12/2026: Mod 465 — N2. Cinco memórias jogáveis no meio da última conversa de cada Bispo e da Ganância (`memorias-flow.js` textos e ritmo, `memorias3d.js` cenário). Um robô derrotou os cinco na luta da história e andou até cada luz.
- 21/12/2026: Mod 462 — A3, B10 e B11, sem gastar créditos. A3: efeitos do bando e modelos dos inimigos preparam no carregamento, então a primeira luta não engasga. B10: torres, muralha e casas do castelo descem até o chão; as dez casas soltas viraram duas fileiras viradas para a Escada do Sol; o relevo que entrava no salão e o morro que subia por cima da muralha saíram; varredura da área: de 39 paredes invisíveis e 88 frestas para zero de cada (sobram 4 avisos de "sem colisão", conferidos andando contra as peças: todas barram). B11: colunas, troncos, estalagmites e pedras da caverna agora barram pelo mesmo formato que se vê; cristais presos ao teto por estalactites, arcada apoiada no chão, lascas soltas removidas, estátuas no pedestal, cela do ouro com paredes e tesouro de verdade, mesas e correntes no laboratório, casca das árvores contínua. Missão do vulcão jogada por robô da entrada ao portal do Bispo sem travar. Não testado em celular de verdade.
- 20/12/2026: Mod 461 — B12, sem gastar créditos. A linha branca nas montanhas verdes era uma fresta entre a malha fina do prado e a malha grossa em volta: agora as duas dividem as mesmas linhas. Outra parte do "fim do mapa" era a serra da Estrada das Cartas fechando o vale do Teren; ela saiu de lá. Grama e rocha novas por pixel (`montanha-viva3d.js` + `assets/montanha-viva.webp`, 57 KB, feita por `tools/textura-montanha.cjs`) no chão de Eldória, da jornada do Ato II e da Estrada das Cartas. Serras do fundo: neve só nos cumes. Assentados no chão: o tronco da clareira, as 17 sebes da vila e as pedras do oratório. Custo por quadro igual ao de antes nas cinco vistas medidas no computador. Não testado em celular de verdade.
- 20/12/2026: Mod 460 — B14 e B13, sem gastar créditos. B14: a missão do Ato I (celeiro, abismo, prisão, Guardião, portal do Bispo) passou para a caverna da escada gigante; a caverna antiga (`sewer3d.js`) saiu. Regras em `celeiro-caverna.js`, cenário em `celeiro-caverna3d.js`. B13: 13 abrigos no lugar de 19 (um em cada uma das 7 cidades e 6 estratégicos); ativar define onde o herói renasce, o mapa viaja entre os registrados e o jogo salvo a partir do Ato I começa no escolhido. Os pés afundavam porque o herói nascia no terreno, embaixo da laje; agora nasce em cima dela, e a laje fica acima do chão. Pilares com pedra lavrada e chama azul quando registrado. Testado no jogo: do massacre ao Bispo 1 com o robô, morte e saída nas zonas da caverna, 60 FPS no celeiro e no pé da escada. Não testado em celular de verdade.
- 20/12/2026: Mod 459 — G1, G2 e a onda do G3, sem gastar créditos. Peças de desenho novas em `poder-abissal3d.js` (colunas de luz, cortes, redemoinhos, rasgos no ar, chão rachado), todas comidas por ruído. Bispo 1: a luz é puxada do chão para a lâmina, o dia escurece, a coluna cai de lado à vista do jogador e corre em duas asas até a explosão. Bispo 2: tornados de fogo carmim, portais recortados no ar, Eclipse com lua crescente de gume branco, ultimate com rastro na espada gigante e estrela que estoura no contato (presença, selos e lua continuam os mesmos). Bispo 3: onda em labaredas. Dano, alcance e tempo não mudaram. Os poderes dos Bispos 2 e 3 agora são montados na entrada da luta: a maior travada da ultimate caiu de ~210 ms para ~23 ms; 60 quadros por segundo no computador.
- 20/12/2026: Mod 458 — G14, G15, G17 e D5, sem gastar créditos (não havia fênix na conta do Meshy). Fogo novo em `chamas3d.js` (labaredas, caudas e um jeito de vestir qualquer modelo de fogo). Fênix: corpo do `PassaroLava.glb` com as asas de penas do `AsasHeroi.glb`. Estrelas: o selo de runas virou um rasgo no céu com a noite dentro; estrelas descem como cometas e a última explode em supernova azul. Dragão do Julgamento: é o dragão do Gaspar, em chamas. Nos três, a câmera recua, olha para cima e escolhe o lado sem tronco. Anjo-guia e Mira: o clipe de parado girava a cabeça de +100° a -143° em 4 s; `parado-calmo3d.js` deixa só 10% do movimento. Altura: Anjo-guia 0,92 → 0,85 e Mira 1,04 → 0,93 da referência do herói (cabeças na mesma linha). FPS em 1280×720: 59 a 64 nos três poderes, pior quadro 37 ms.
- 20/12/2026: Mod 457 — G13 e G11. Juízo do herói: as asas são as da Ganância separadas do modelo (`tools/asas-heroi.mjs` → `AsasHeroi.glb`, 1,5 MB), pintadas no branco do capuz com ponta violeta (`asas-juizo3d.js`); os dois braços estavam com os lados trocados e cruzavam por dentro do tronco (por isso um "sumia"); o buraco negro encolhia pela metade no arremesso e agora cresce; a explosão é a `supernova3d.js`. Dano e 17 s de cena iguais. Ultimate da Ganância: ela decola, ergue a espada (que fica na mão), a estrela cresce no alto, cai e explode; cena sem a fuga de 17 s para 10 s; saíram o combo parado, a tela azul de 7 s, os aros e cones. `greed-ultimate-plasma3d.js` e `greed-ultimate-blast3d.js` ficaram sem uso e saíram.
- 20/12/2026: Mod 456 — G6, G7 e G10 (`supernova3d.js`). Voo: a inclinação do corpo era somada por cima da do quadro anterior e ele ia virando sozinho; o clipe de pouso tinha a cabeça 0,7 m abaixo do quadril. Agora agacha, sobe, plana deitado com as pernas atrasadas, freia com as asas e pousa de pé. Explosões: volume percorrido raio a raio (implosão, clarão, casca rasgada, núcleo que fica aceso), sem esfera, cone, anel ou cilindro; a estrela da boca foi de 24 para 42 m/s. Fim da fase 3: energia que cai para dentro do corpo e supernova no peito, com os mesmos tempos. Achado no teste: perto da parede ela anunciava quatro sóis e nenhum nascia; corrigido. De perto o clarão diminui para não cegar. 60 FPS no computador; não testado em celular de verdade.
- 20/12/2026: Mod 455 — D6 e G12 (`coliseu-vida3d.js`). Plateia: pessoas de ouro em instâncias, com braços, "ola" e torcida que reage à luta (antes eram vultos pretos arredondados). Braseiros com labareda (eram cones brancos). Pedra com blocos, areia riscada, escudos e panos no muro. O contratado fala como a pessoa da festa, o contrato toma o corpo e só então aparece o demônio; derrotado, volta a ser gente. A gente da Via, da festa, da feira e da arena ficava parada como estátua: a animação agora roda. Aura sem runas nem cilindros (vale também para a fúria dos chefes).
- 20/12/2026: Mod 454 — E1 e E3. As dimensões foram todas fotografadas; as dos Bispos e da Ganância ficaram como estão. Refeitas (`dimensoes-interiores3d.js`): caverna de gelo (um corpo só, sem frestas, paredes em conchas, feixes de luz, gente presa no gelo do fundo), dimensão distorcida (vila e serra penduradas no céu, lua, relógio do ZAR'KHAEL andando para trás), torre (abóbada gótica, vitrais, estandartes, luar) e estalagem (lareira, mesas sólidas, casacos e malas dos hóspedes, janelas com neve). Bichos por região (`vida-ambiente3d.js`): pássaros no chão que levantam voo, borboletas, gafanhotos e lagartos; coelho e pássaro dourado não nascem mais na areia nem na neve. Os portais de anel branco da torre e da caverna viraram portais de luz. Defeito achado jogando: dois toques em E recomeçavam o piso da torre e abriam o portal no meio da luta; corrigido. Torre (7 pisos) e Ato III até o ZAR'KHAEL jogados pelo jogador automático, sem travar.
- 20/12/2026: Mod 453 — G18, G20, G21, E2 (e G22 marcado, feito no 450). Mapa em tela cheia (`mapa-ui3d.js`): oito regiões, arrastar e zoom, relevo e curvas de nível, nomes que não se sobrepõem, ficha do abrigo com botão de viajar, objetivo sempre visível. Corrigidos: o deserto ficava fora do mapa, entrar numa dimensão abria pedaços errados da névoa e dois lugares vazios de Eldória se chamavam "Invernália" e "Deserto dos Fragmentos". Cartões VS com retratos dos modelos atuais. Capim macio (`capim3d.js`). Pausa em coluna, com a missão atual.
- 20/12/2026: Mod 452 — E6. Lugar final do deserto refeito (`guardador3d.js`): estátua do Guardador (capuz forrado de mãos, braços que puxam o manto, coroa de dedos) com um olho nas mãos que segue o herói; avenida de devedores de pedra de joelhos; contratos presos na areia; Boca da Raiz feita de duas mãos, com o fiapo vermelho da Mira; portal do fim virou um rasgo de luz e só aparece no fim (antes aparecia desde a chegada). A abertura toma a tela: braços escuros fecham, o olho encara e o rasgo abre. Saíram os objetos antigos e os cactos e ossadas a menos de 85 m. 60 quadros por segundo no computador, em qualidade baixa.
- 20/12/2026: Mod 451 — A2, jornada real. Jogado da abertura ao fim do Ato VII. Corrigido o que impedia terminar: Verme da Areia na estrada do Ato III, herói jogado para longe da Ganância, bússola apagada no Ato VII e progresso do Ato VII perdido ao reabrir. O herói volta para onde parou, a bússola segue a estrada, dois lugares novos no gelo (sapatos da Elin, bonecos da Lira), descobertas do deserto ao alcance da trilha e Cobradores com vida por ato.
- 19/12/2026: Mod 450 — pacote pequeno. D7: ninguém mais guia o herói correndo. No Ato III o Anjo já espera na boca da gruta e no fundo dela; no Ato IV a Mira já está na beirada do mirante; no Ato VI ela espera em três paradas (árvore, barcos, estátua) e a bússola segue as curvas do rio seco (`guiaNaRota`). E4: a coluna de papéis em volta da torre saiu, e as cartas ao vento param a 70 m dela; o vórtice no céu continua até chegar a referência do E5. G19: moedas e corações em fileira própria, painel da missão sem caixa, com fio dourado e brilho quando o objetivo muda. G16: lâmina celestial própria (`celestial-blade3d.js`), descida do alto, marca no chão com um arco por lâmina e feixe no quinto acerto. A fera do ZAR'KHAEL não fica mais na frente da câmera na fala da queda.
