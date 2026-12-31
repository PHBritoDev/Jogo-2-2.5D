# Pesquisa: o mundo (Mod 529, item A13)

## O que a pesquisa ensinou
- A névoa precisa repetir a conta do céu, na direção do olhar, senão a serra vira um recorte da cor errada (discourse.threejs.org/t/matching-fog-color-with-the-sky-shader/52018).
- Emendas de terreno se escondem com saia e com alturas iguais na borda; saia não resolve degrau de verdade, a altura tem que casar (gamedev.net/forums/topic/713470-terrain-lod-and-cracks; community.cesium.com/t/skirts-tablecloth-overhangs/1864).
- Ponte pênsil: mastro, cabo principal, pendurais e o cabo cravado na terra atrás do mastro (wikipedia.com/wiki/Suspension_bridge_types).
- Efeito de estado se lê pela forma: a chama acompanha o corpo e deixa o contorno do personagem aparecer (gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite).

## O que foi feito
- Serra de Eldória, saída do vulcão e vale da Primavera: a altura trocava de uma vez e deixava paredões de até 440 m. Agora uma serra entra na outra.
- Serra distante na cor da terra do vale, sem chapa cinza de neve logo atrás.
- Névoa segue o degradê do céu e nunca cobre tudo (`perspectivaAerea`).
- Capim não nasce mais em paredão.
- Cair no desfiladeiro da ponte do dojo ou da Vigia mata, avisa e devolve na beira.
- Ponte do dojo com encontros de pedra, mastros, cabos, pendurais e escoras.
- Cavalo travava com o focinho na lanterna da escada do dojo; agora contorna.
- Lava: labaredas no corpo (`fogo-corpo3d.js`) e aviso QUEIMANDO fora da caixa da missão.
- Jaula das carroças: a grade veio com a malha rasgada; refeita no Blender, com o assoalho de tábuas original.

## Conferido e sem defeito
- Bússola: aparece em cima, no meio, com a distância.
- Presos das carroças: com textura.
- Efeito parado no ar: 10 lutas com os quatro demônios e 4 emendadas numa cena; não consegui repetir. Se voltar, o gancho `efeitos()` diz o que sobrou.

## Corrigido depois (Mod 530)
- A linha clara pontilhada na serra de Eldória continuou no Mod 529: o primeiro ajuste estava no lugar errado e saiu. Ela era a divisa entre grama e pedra, onde o relevo da pedra entrava de uma vez. Agora mistura-se a inclinação das duas. Achada desligando uma peça por vez.
