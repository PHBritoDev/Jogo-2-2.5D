# Marcas e chance das peças (Mods 567 e 568)

## Pesquisa
- [Análise de God of War Ragnarök](https://bottomfeeder.substack.com/p/god-of-war-ragnarok-five-game-systems): muita peça que só soma um pouco de número, e ninguém nota a diferença.
- Monster Hunter: a chance de cada peça existe, mas o jogador depende de [guias de fora](https://bossdown.com/guides/monster-hunter-wilds-materials-farming/) para planejar.

## Marcas
O nível da espada e do cavalo só somava número. Agora os níveis 3, 6 e 9 abrem uma escolha entre duas, que se vê no golpe seguinte. Trocar é de graça.

| Nível | Espada | Cavalo |
| --- | --- | --- |
| 3 | Eco ou Passo Cortante | Couro Grosso ou Passada Longa |
| 6 | Ferida Aberta ou Contra-ataque | Coração Forte ou Bom Ouvido |
| 9 | Lâminas Irmãs ou Corte do Horizonte | Peso de Guerra ou Escudeiro |

Regras em `marcas.js`, efeitos em `marcas3d.js`. O servidor só aceita marca que o nível já abriu.

## Chance em cima do inimigo
Vale a pena, mas não o tempo todo: com vários inimigos, número fixo em cada cabeça tapa o golpe que está vindo. Ficou assim (`chance-peca3d.js`):
- aparece só no alvo, embaixo da barra dele, nos primeiros 6 segundos da luta;
- mostra o ícone e a chance de verdade, a mesma conta de quem larga a peça;
- a peça que falta para a próxima melhoria tem aro dourado;
- quando a sorte já demorou o bastante, aparece "certo".
