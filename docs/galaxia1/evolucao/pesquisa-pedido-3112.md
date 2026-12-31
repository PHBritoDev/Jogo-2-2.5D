# Pesquisa do pedido de 30/12 (peças, economia, evolução, ícones)

## Inimigos no mapa, renascimento e peças (G4, C5, C6)
- **Genshin Impact, Respawn** (genshin-impact.fandom.com/wiki/Respawn): comum volta sozinho depois de um tempo, elite volta com o grupo dele. Aqui: comum 4 min, chefe de bando 12 min, e só com o jogador longe (55 m).
- **Espaço entre conteúdos** (gamedeveloper.com, "The importance of content spacing in open world design"): perto de 60 s entre uma coisa e outra; luta e calma se alternam. Os 142 bandos foram postos com distância mínima.
- **Coleira** (en.uesp.net, Leashing): conta a partir da casa do bando, com raio maior que o de ataque; desistiu, ele volta inteiro. Aqui 13 m ataca, 62 m desiste.
- **Azar tem limite** (OSRS wiki, Bad luck mitigation): depois de N tentativas a peça vem de qualquer jeito. Garra 4, couro 6, cristal 9.
- **Entrada e saída de moeda** (dev.to "game economy", unity.com, cs.cornell.edu "Balance"): toda fonte sem fim precisa de um gasto sem fim. Fonte: bandos e venda. Gasto: níveis da espada, do cavalo e fusão, que ficam mais caros.
- **The Witcher 3**: o que o monstro larga serve para o próprio combate. Aqui a garra é da espada, o couro do cavalo e o cristal dos poderes.

## Evoluir sem jogar fora o que já foi gasto (C1, C2, C3, C4, C8)
- **Genshin, armas**: a arma velha vira experiência da nova e devolve quase tudo. Aqui a fusão passa o nível inteiro.
- **Peça melhor vale três da de baixo**, com troco: quem está no Ato VI não volta ao Ato I para caçar garra fraca.
- **Hits-to-kill**: comum em 3 a 6 golpes; Bispo entre 80 e 200 s. O simulador `tools/balanco/jornada.mjs` agora também melhora e funde a espada com as peças da história.
- **Loja**: as quatro espadas ficaram a pelo menos cinco etapas uma da outra, com preço que dobra.

## Ícones (A6)
- pixune.com "How to design game icons", artstation (Mackey), gamedeveloper "Icon design rules": uma figura só, fundo escuro, luz forte de um lado e silhueta que se lê a 40 px.
- Ferramenta: folha 3×3 no Meshy (texto para imagem), pintura a óleo digital, recortada em nove.

## HUD e bússola (A4, A5)
- Epic, "Designing for mobile": o polegar alcança o canto; o que se usa toda hora fica maior e mais perto.
- gamedeveloper "Sense of direction: Insurgency compass": faixa por rumo, com marca e distância; não aponta o caminho como uma seta.

## Explosões de energia (G3)
- 80.lv (explosão estilizada inspirada em LoL, UE5; efeitos no estilo Zelda), jettelly (explosão em Godot), realtimevfx.com (Brais, Water Ball Explosion), fórum do three.js "Explosion Shockwave VFX" (54742).
- Ordem das camadas: clarão curto, corpo com borda nítida que se rasga por ruído (não desbota), casca de pressão por cima, parede de choque no chão, marca quente que esfria devagar, faíscas e pedras.
- Lições medidas aqui: somar luz em muitas camadas vira branco, então cada camada também cobre o que está atrás; a bola nunca passa de 43% da distância até a câmera; o desenho do chão muda por poder (5 pontas, X, espiral), para dar para reconhecer sem ver o nome.

## Inimigos espertos (B2)
- DOOM 2016 (fichas de ataque, strayspark.studio): poucos atacam por vez, o resto cerca. Já valia no diretor dos demônios.
- gamedeveloper ("Enemy attacks and telegraphing", "Anatomy of an enemy attack in Dark Souls 3") e Elden Ring (gamesradar, pcgamer): o inimigo reage ao golpe que saiu, não ao botão; gamedev.net 708540: espera e erro para ele não desviar de tudo.
- Aplicado: chance por espécie, teto de 68%, espera de 4,5 a 7 s, no máximo metade do bando foge do mesmo poder.
- Medido no jogo: fugas vistas no Olho da Tempestade e no Dragão; nos outros poderes o aviso chega, mas quem está atacando não consegue sair.

## Cortes gigantes (B3, B4)
- Lição: a fita que segue a arma recebe poucas amostras por golpe e sai com cara de pano. O que lê como corte de jogo de ação é um arco pronto no plano do golpe, com fio branco fino, corpo na cor da arma e pontas afiadas.
- De quina o arco vira um risco: o plano deita até mostrar a face para a câmera.
- O dano acompanha o desenho: herói +1,9 m além da ponta, demônios 30% a mais, Bispos +1,1 m.

## Duelo da Mestra (E1)
- **Sekiro**: o golpe avisa antes (brilho na lâmina) e a resposta certa abre a guarda. Aqui o choque de lâminas e o contra-ataque da esquiva perfeita valem contra ela.
- **Ghost of Tsushima**: calma antes do duelo, vida dividida em fases e golpes que matam rápido dos dois lados.
- **Medido por robô** (herói como ele chega no Ato III: nível 18, 2 Despertares, 1500 de vida): quem esquiva 90% dos golpes vence em 67 s com um quinto da vida; quem esquiva 60% perde em 37 s com ela na metade. Só tem uma chance, por isso precisa ser justo.

## Combos no ar (B6)
- **Devil May Cry 5** (gamewith.net, samurai-gamers.com, svg.com): o "enemy step" usa o inimigo de degrau e devolve os golpes do ar; esperar no meio do combo muda o golpe seguinte (o Roulette Spin do Nero sobe os dois). Aqui: pisão e roda.
- **Giro até o inimigo**: sem fonte escrita boa; a broca foi ajustada olhando quadro a quadro no jogo. Três voltas em 0,7 s, corpo deitado, sai por cima para o combo continuar.
- **Sem botão novo**: distância, pausa e pulo escolhem o golpe. No celular não cabe outro botão.

## Loja, encomendas e plantas (D2, C5, C7)
- A busca por texto sobre lojas de jogo trouxe pouco: só o geral (um ponto que chama o olho, luz antes de enfeite, loja com a cara do lugar). O resto foi decidido olhando as fotos do próprio jogo.
- **Cenário**: as prateleiras de blocos viraram uma pintura com janela de luar; quem atende fica na frente da janela, que é o ponto mais claro.
- **Tela**: quem atende à esquerda, figuras grandes no meio, ficha do item à direita. A mesma tela serve para todas as abas. No celular em pé a loja fica embaixo.
- **Encomendas**: três por vez, sempre possíveis no ato em que aparecem, pagam 1,75 vez o valor de venda. Recusar troca a proposta na hora.
- **Plantas**: nove, cada região com as suas, no mesmo lugar sempre; voltam dez minutos depois. Colhe quem passa perto a pé.
- **Medido no jogo**: aceitar, entregar, recusar, vender, coletar tudo e comprar, no monitor e no celular em pé, com as moedas batendo em cada passo.

## Demônios a cavalo (C8)
- **Elden Ring, Cavalaria da Noite** (game8.co, gamerguides.com): o golpe varre baixo e pega cavaleiro e montaria; quem anda ao lado desvia pela velocidade. Aqui: braço no alto por 0,85 s, um de cada vez.
- **Perseguição em mundo aberto** (xboxplay.games, gamedeveloper.com sobre o cavalo da Rockstar): inimigo que "rouba" velocidade estraga a cena; o jogador precisa saber se está sendo alcançado. Aqui a velocidade deles é fixa: 15,4 m/s, mais que o galope no mato (13,6) e menos que na estrada (16,2), e o painel mostra a distância.
- **Medido no jogo**: sem desviar, o cavalo do herói cai em 23 s; abrindo para o lado no aviso, em 28 s ele perdeu só um terço. No Ato II cada demônio aguenta cinco golpes de espada.

## Cavalos raros e a doma (C9)
- **Red Dead Redemption 2** (primagames.com, gamespot.com, rdr2.org): quanto melhor a raça, mais difícil a doma; o cavalo joga o corpo para um lado e o cavaleiro puxa para o outro; quem cai recomeça; os raros vivem em um lugar só do mapa.
- **Aqui**: Rubi (Vale do Entardecer, Ato II), Fantasma (Invernália, Ato III) e Meia-noite (deserto, Ato VI). Três partes: achar, perseguir até cansar (30 a 42 s sem se afastar) e domar (17 a 25 s). Nos dois últimos, demônios a cavalo entram no meio e é preciso vencê-los antes de encostar.
- **Medido em simulação** (reação do jogador em segundos): 0,22 s vence 96%, 67% e 47%; 0,35 s vence 20%, 3% e quase nada. O cavalo solto da história: 100% e 90%.
- **Visto no jogo**: corrida e doma dos três, queda e segunda tentativa (Rubi), caçada no meio (Fantasma e Meia-noite) e a missão do cavalo solto jogada pelo piloto até a carroça 3.

## Moradores: rosto, cabelo e postura (D1)
- **Maquiagem em camadas** (dev.epicgames.com MetaHuman, create.roblox.com, manual.reallusion.com, tips.clip-studio.com): olho, bochecha e boca separados por cima da pele. Aqui cada mulher tem delineado, sombra, blush e batom próprios.
- **Cabelo** (80.lv, yelzkizi.org): base fechada no couro, raiz colada no crânio, mechas sobrepostas como telha, fios soltos por último. Aqui cada corte nasce no crânio medido de cada corpo e segue cabeça, pescoço e peito. Barba e careca feitas do mesmo jeito.
- **Rosto limpo** (sydianandrewchen.github.io, 80.lv sobre Genshin): normais do rosto suavizadas. O rosto tinha uns 80 pixels da folha; agora tem área própria de 512 por 640.
- **Postura** (o criador viu: corcundas, ombro estranho, cinzentos): os clipes vinham de um corpo com outro repouso. A pose média de cada clipe volta para o corpo ereto, o ombro desce 9 graus, o braço pende; o movimento em volta da média continua. Medido em teste e visto de lado.
- **Cinza**: a sombra das barracas apagava a pele. Pele mais quente na pintura e uma luz própria fraca no corpo.
- **Visto no jogo**: vila de Eldória e cidade do gelo. A carroça do Teren não aparece mais na história desde o Mod 398.

## Os quatro Bispos em seguida (E3)
- **Boss rush** (bugnet.io, tropedia.fandom.com, gamedeveloper.com): a cura entre um chefe e outro é o que decide se a sequência é justa; curar demais tira o peso, curar nada cansa. Um projeto do itch.io testou 30% e achou pouco. O criador pediu 25% e recomeço do primeiro.
- **Aqui**: a luta seguinte abre sozinha, a conversa não se repete para quem recomeça, o prêmio sai inteiro no fim (não dá para repetir o primeiro Bispo por moeda) e fechar o jogo no meio não cura.
- **Visto no jogo**: 30% de vida virou 25% a mais na luta seguinte, a morte no terceiro voltou ao primeiro.

## Portão da Ganância (E4)
- **Shadow Fight 2** (en.wikipedia.org, shadowfight.fandom.com): os Portões das Sombras prendem demônios e cada demônio tem um selo; o portão leva ao mundo do Titã. A aparência não é descrita por escrito, então o desenho aqui é próprio.
- **Portais** (80.lv, polycount, tympanus.net, godotshaders.com): espiral em coordenada polar com raio em logaritmo, camadas em velocidades diferentes e deslocadas pela direção da câmera para dar fundo.
- **Aqui**: porta dupla de 24 m sobe da areia, uma tranca com a cor de cada Bispo, as quatro quebram em ordem e as folhas abrem; o poço puxa a areia. A fila de devedores abriu para o caminho ficar livre.
- **Visto no jogo**: cena inteira, aviso ENTRAR NO PORTÃO e a luta da Ganância começando.

## Forma final (E2)
- **Pano que rasga** (gamedevserj.github.io, mirzabeig.substack.com, gamedeveloper.com sobre dissolve): ruído com limite corta o tecido e um segundo limite, um pouco antes, acende a borda. Aqui o ruído é esticado de cima para baixo, para o corte seguir o pano e virar tira, e 30 tiras saem voando e queimam.
- **Rachaduras**: o encontro de duas células (Voronoi) dá galho de rachadura; ruído comum dá mancha. O desenho usa a pose de repouso do modelo, então não escorrega quando ele se mexe.
- **Aura** (superhivemarket Aura FX, fórum da Unreal, 80.lv): fita larga e cheia parece banana. Fios finos dentro de uma fita quase transparente parecem energia correndo. Na frente do corpo a fita quase some, para não tapar o herói.
- A busca sobre cenas de transformação trouxe pouco; a ordem da cena (giram, entram um por um, rasga de costas, olhos de perto, abre) foi acertada olhando as fotos.
- **Visto no jogo**: inventário, cena inteira de noite e a luta com a Ganância já na forma nova. Ela ganhou 43% de vida para acompanhar.

## Campeão de ouro no lugar da sombra do herói (A3)
- **Campeão Gundyr, Dark Souls 3** (darksouls3.wiki.fextralife.com, videogamer.com, gamedesignskills.com): o mesmo lutador volta mais rápido e insistente, com fase nova perto da metade da vida e arma de alcance longo. Golpe novo pesa mais do que vida a mais.
- **Aqui**: a última luta do Coliseu é contra o Amaro, pai do Nico, coberto de ouro: corpo de morador vestido, espada própria, golpes próprios e segunda fase aos 50%. Quando o ouro cai, é ele que acorda no mesmo lugar.
- **Visto no jogo**: entrada, luta, prêmio, recusa e queda. Corrigido olhando: ele aparecia sem roupa, tinha o mesmo nome do herói de teste e a câmera das asas atravessava o corpo dele.

## Herói parado e falas (A1 e A2)
- Parado calmo só respira; na guarda a cabeça anda no máximo 2,1 cm e o olhar fica no lugar.
- Lidas as falas dos sete atos. Os moradores e os pedidos da vila agora mudam conforme o ponto da história, e nenhuma fala cita coisa que a tela desmente.

## Visual da Ganância (G5)
- **Metal de Genshin Impact** (bjayers.artstation.com, adrianmendez.artstation.com, h1fired.github.io, juejin.cn): o metal usa uma rampa presa à câmera, por cima da luz comum, só onde o mapa manda. É isso que faz o dourado brilhar em qualquer lugar escuro.
- **Forma de chefe** (unity.com sobre personagem reconhecível, rocketbrush.com): silhueta e material primeiro, detalhe depois. A silhueta dela já era boa; o material é que estava errado.
- **Aqui**: o mapa de metal do modelo separa o enfeite; ele vira ouro, o forro vira veludo, o preto vira seda e veios de ouro sobem pela roupa e pelas asas, mais a cada forma. O rosto continua de pele. O cartão de luta foi refeito com ela vestida assim.
- **Visto no jogo**: as duas primeiras formas em luta, 60 quadros por segundo.

## Dificuldade (B1)
- **Dano em área com freio** (classic.wowhead.com/news=311954, warcraft.wiki.gg "Area damage and healing caps"): no World of Warcraft Classic o dano por alvo cai aos poucos quando a magia acerta muita gente. Num fórum de Project Gorgon pedem o contrário do corte seco: que o alvo principal sempre leve um golpe forte.
- **Nível do mundo** (genshin-impact.fandom.com, gameriv.com): lá o inimigo sobe com o jogador. Aqui não: o criador quer que os inimigos antigos fiquem mais fáceis quando o herói evolui. A força continua fixa por lugar.
- **Medido com um jogador mediano no nível que a história dá**: um lançamento só tirava 62% da vida de três elites no Castelo de Gelo. Agora cada lançamento bate cheio até 25% da vida de cada inimigo comum e o resto entra com 30%.
- **Trigo na frente da luta** (godotshaders.com "camera occlusion dither", practiceflip.substack.com): o que tapa o personagem some só entre a câmera e ele. No campo do 1º Bispo o trigo deita nessa faixa.

## Jogado do zero (Mod 560, F1/F2)
- **Primeira luta** (gamedeveloper.com sobre o Cemitério de Cinza de Dark Souls 3, uxdesign.cc sobre a primeira luta de Ghost of Tsushima): a primeira luta ensina e deixa errar. O piloto morria quatro vezes nela; agora os bandidos têm metade da vida e o golpe vale 62%, e ele passa sem cair.
- **Volta perto**: quem caía no Ato I renascia na vila e andava 84 segundos. Agora volta para onde a luta começou.
- **Tela preta**: ao PULAR a cena do amanhecer, o escurecer atrasado chegava depois do clarear e a luta seguia no escuro. Corrigido na origem e com uma vigia que abre a tela se o jogador já está no controle.
- **Arena do 2º Bispo** (cgworld.jp, CEDEC 2025, FromSoftware sobre fundo que guia o olhar; creativebloq.com, Arkheron, sobre silhueta): era preto sobre preto. A guerra que ele perdeu queima no horizonte e a silhueta dele aparece contra o fogo.
- **Pedra dos golpes**: cinco efeitos usavam um sólido regular quase preto. Todos usam a mesma lasca irregular com veio e brasa (`lasca3d.js`).

## Mod 561 — jogando do Ato III ao V (F1/F2)
Fontes: gamedeveloper.com, "In defense of non-regenerating health" (Ninja Gaiden Sigma 2 devolve a vida só fora da luta); giantbomb.com, "Regenerating Health".
- A vida volta 4% por segundo, só fora do combate e depois de 5 s sem apanhar. Não volta na dimensão dos Bispos, na noite da abertura nem na fuga do vulcão.
- Porta da taverna (onda 4): golpe 1,5 e, a cada nova tentativa, 25% mais fraca (mínimo de 50%).
- Câmera: não entra mais em casa nem em beiral; copa de árvore, telhado e parede das peças da estrada abrem quando ficam entre a câmera e o herói.
- Estradas dos Atos IV e V: tapete de capim e flores em volta do herói (`relva-estrada3d.js`), pedra talhada com musgo e marco romano (`pedra-estrada3d.js`). Medido no PC: 57 a 61 quadros por segundo.
- Ato IV: os bandos caíam em 8 a 16 s, com 0 a 25% da vida perdida. Com a vida nova (3,3), a primeira luta leva 40 s e tira 57%; as outras cinco ainda levam 15 a 19 s e tiram 11 a 19%.
- Ato V: com 2,9 de vida e golpe 5, a primeira luta matou o piloto e as outras tiraram até 98%. Ficou em 2,75 e 4,6; falta medir de novo.
- Bispos 3 e 4: 133 s com 96% da vida perdida e 134 s com 84%, sem queda. Ficam como estão.
- Magia só passa a fazer estrago cheio num inimigo antigo quando o golpe vale mais de três vidas dele.

## Mod 562 — Atos V a VII jogados até o fim (F1 e F2)
- Fontes: [How to design a boss rush mode](https://bugnet.io/blog/how-to-design-a-boss-rush-mode) e [Game Developer, boss rush](https://gamedeveloper.com/design/boss-rush-mode-boss-yes-not-so-much-rush): a vida que volta entre as lutas é o que decide se a sequência é justa. Os 25% são pedido do criador, então quem mudou foi o Bispo: mais curto e com golpe 20% menor só na revanche.
- Medido com o robô: revanche antes, 40 a 134 s por Bispo e queda no segundo ou terceiro; depois, 33, 57, 36 e 79 s, os quatro vencidos sem cair (medido com golpe em 60%). Com os 80% que ficaram: 35, 49, 41 e 79 s, 17 a 49% da vida em cada, também sem cair.
- Defesa da vila 41 a 77 s e 25 a 49% da vida; dragão 73 s; Ganância 208 s nas duas formas, 100% da vida somando as duas, sem queda. Jogo terminado.
- Campeão de Ouro: antes 79 a 83 s, 188 a 239% da vida e 2 quedas; depois 70 s, 139% e 1 queda, com o equipamento fraco do atalho de teste e um robô que não sai do eco.
- Rio seco: a rachadura era cor de vértice numa malha de 5 m. Placa de barro tem de ser desenhada no sombreador (Voronoi pela distância até a borda).
- Resgate das quatro famílias: 71 s, um toque no fogo. O robô parava num canto entre a casa e uma floreira; agora segue `SevenSinsDebug3D.rota()`, que também prova que há caminho a pé até cada porta.
