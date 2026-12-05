# Mod 392: Invernália Baixa e a neve refeita (Ato III)

## Painel ADM
- **Início do Ato III** (aba TP) põe a campanha no passo 15 e leva o herói à saída de Cinzária, onde começa o Caminho das Pétalas.
- O antigo salto `act3` do modo debug virou a função `jumpAct3(step,sub)`, usada pelo painel e pelo modo debug.

## A cidade de casas genéricas saiu
A cidade antiga ficava num vale verde (150,-40) e tinha caixas de gelo e um kit GLB de casas. Ela foi removida.

A história dos passos 16 a 19 agora acontece na **Invernália Baixa**, uma vila nórdica no platô da estrada que desce da cidadela. Os dados estão em `invernalia-town3d.js` e a arte em `invernalia-art3d.js`. O pescador, a moradora, a estalagem, o porão, a guilhotina, o ataque, a caverna e o caminho do Anjo continuam lendo `SNOW_CITY` (`snow3d.js`), com os mesmos nomes de campo.

A vila tem:
- 14 casas e a estalagem, em quatro estilos (madeira vermelha com friso branco, enxaimel creme, tábuas azul-ardósia, pedra com reboco). Cada uma tem telhado íngreme com neve grossa, telhas aparecendo no beiral, pingentes de gelo, chaminé, janelas com venezianas, alpendre, lenha empilhada e neve junto às paredes.
- Uma praça calçada com poço, três barracas de feira, um pinheiro enfeitado, lanternas de rua, dois portões com flâmulas e muretas, e um lago congelado com píer.
- Um morro com a boca da caverna, a leste da praça.
- Janelas quentes que acendem à noite e fumaça nas chaminés.

Custo de desenho: duas chamadas para a vila inteira (alvenaria e luzes), mais um `Points` para a fumaça. A colisão é feita por círculos registrados no mundo do Ato III.

Outras mudanças ligadas à vila:
- O "Bairro da muralha", ao lado da cidadela, usa o mesmo gerador de casas.
- O vale antigo voltou a ser campo, sem a mancha branca reta.

## Neve e relevo
- **Vale e encostas.** O caminho corre num vale. As encostas sobem devagar e, longe da trilha, viram paredões com cristas (ruído *ridged*). Os lagos, a vila e a cidadela abrem bacias.
- **Sem paredão nas emendas.** Fora da trilha, a cota mistura as alturas dos caminhos vizinhos. Antes, o terreno herdava só a altura do caminho mais próximo, o que criava muros verticais (por exemplo, no lago de gelo).
- **Cidadela num outeiro arredondado.** As torres agora tocam o chão; antes havia um corte retangular. A escadaria desce num talude.
- **Rocha pela inclinação real.** As encostas íngremes mostram rocha estratificada com neve presa nas saliências. As partes suaves ficam brancas.
- **Maciço distante no lugar dos cones cinzas.** É a mesma função de relevo, numa malha grossa até muito além do vale: florestas escuras, rocha e cristas nevadas. A névoa foi alongada para mostrar as camadas.
- **Neve leve na região inteira.** Os flocos são lentos e balançam, com uma camada distante para dar profundidade. A neve local antiga, só na cidade, saiu.
- **Câmera.** A encosta é amostrada em 10 pontos, e a câmera nunca fica abaixo do chão. Isso acaba com as telas pretas nas subidas.

## Testes
- `tests/invernalia-town.test.mjs` cobre:
  - a história na vila nova;
  - o platô plano;
  - casas sem sobreposição e fora da rua;
  - a estrada sem degraus;
  - o guia que termina na praça;
  - os marcos na beira da estrada;
  - o relevo misturado.
- Ajustados: `cutscenes-skip.test.mjs` (a área extra da caverna antiga saiu) e `tests/ascension311.test.mjs` (10 amostras de encosta).

## QA (`qa/`)
Fotos tiradas no Chromium headless (SwiftShader), com câmera livre e com a câmera de jogo:
- o portão da vila;
- a praça com a cidadela;
- a vila e a praça à noite;
- a cidadela no outeiro;
- o lago de gelo;
- o mirante;
- o ADM "Início do Ato III";
- a cena de chegada.
