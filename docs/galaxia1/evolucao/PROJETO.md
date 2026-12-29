# Projeto da evolução (E1)

Pedido literal: [PEDIDO-2026-12-29-EVOLUCAO.md](../PEDIDO-2026-12-29-EVOLUCAO.md). Fontes: os quatro arquivos desta pasta.

## Níveis, fragmentos e Despertar (E2)
- 25 níveis. XP: 0, 60, 150, 280, 450, 680, 980, 1350, 1800, 2250, 2700, 3200, 3700, 4000, 4350, 4700, 5050, 5500, 6000, 6600, 7250, 7950, 8650, 9300, 10000. Nenhum XP antigo vale menos.
- Limite de nível por Despertar: 5, 9, 13, 17, 20, 23, 25. O XP que sobra fica guardado.
- Por nível: +50 de vida, +6 de mana, +4% de dano. Por Despertar: vida ×1,10 e dano ×1,15.
- **Fragmento da Luz:** quando o herói caiu, a luz dele quebrou e demônios fortes ficaram com os pedaços. Três por ato = um Despertar, com escolha de 1 entre 3 dons, trocável fora de luta. Lista, lugares e dons: `evolucao.js`.
- O fragmento é ganho quando a história passa do ponto: ninguém perde nem trava, e jogo salvo antigo recebe o que já mereceu.
- Inimigos por ato (força fixa do lugar, nunca segue o nível): vida ×1 · 1,15 · 1,32 · 1,56 · 1,89 · 2,33 · 2,8; golpe ×1 · 1,1 · 1,21 · 1,4 · 1,66 · 2,03 · 2,39. Todo poder precisa crescer com a força do herói, inclusive o Cerco, que hoje não cresce.
- XP dos Atos V a VII: Coliseu 150 e 220, sombra 500, cada revanche +300.

## Depois
- **E3 moedas:** ganho por ato ×1 · 2 · 3,5 · 6 · 10 · 16 · 25; conversão dos salvos e servidor juntos (`pesquisa-economia.md`).
- **E4 magias:** pontos por uso, II=12, III=45, IV=110, V=250 (`pesquisa-niveis.md`); cada Bispo vencido dá um poder.
- **E5 a E7:** cavalo, aparências por missão e variedade (`pesquisa-cavalo-missoes.md`).

## Estado da construção
- `evolucao.js`: regras escritas, ainda sem teste e sem ligação com o jogo.
- `E2-niveis-e-inimigos.patch`: mudanças prontas em `progression3d.js` e `equilibrio3d.js`. Só aplicar junto com o resto da ligação; sozinhas, desequilibram a luta.
- Falta em `mundo-3d-prototype.js`: função única da força do herói, passar a etapa a `vidaDoInimigo`, vida do Gaspar, do verme e do Coliseu, dono do fragmento, quadro na tela, cena e escolha do dom, efeito dos dons.
- Falta no salvo: `despertar`, `fragmentos`, `dons` em `progressionFields` e numa migração nova com `create or replace function jogo.limpa`.
- Erros achados, ainda por consertar: a recompensa por soltar as crianças nunca é paga (`childrenCleared`); a conquista "Libertador" é impossível (`rescues` nunca sobe); `loadout` some ao recarregar; a cor do cavalo não vai para a nuvem.
