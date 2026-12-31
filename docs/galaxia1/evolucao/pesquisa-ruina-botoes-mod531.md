# Ruínas, botões e plateia (Mod 531)

- Defeito achado numa foto de teste: depois de cair, a torre e o Coliseu pareciam um monte de papel, porque o pedaço de parede do modelo não tem espessura.
- Ideia usada: trocar a malha inteira por pedaços no instante da quebra, com poeira por cima (Swap Destruction Kit, forums.unrealengine.com/t/indiweb-swap-destruction-kit/2859245), e misturar pedra grande perto do prédio com lasca fina em volta (artstation.com/a/56764489). Fratura no vertex shader: GPU Gems 3.
- Cada bloco vira uma pedra com a cor do lugar de onde saiu, mais duas lascas. No Coliseu a parede de baixo fica de pé, quebrada em degraus.
- Botões: pulo, dash, correr, escudo, golpe e cavalo com foto do herói e do cavalo do jogo; o da espada mostra a espada na mão; a moeda é uma peça em 3D.
- Plateia: seis moradores do jogo, enxutos em 640 triângulos, no lugar dos bonecos de cilindro.
- Lição: diretiva `#define` do shader precisa ficar sozinha na linha; texto colado antes dela sem quebra apaga o material sem avisar na tela.
