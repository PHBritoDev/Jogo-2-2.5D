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
- **E5 (feita no Mod 504):** cavalo em oito etapas, regras em `evolucao-cavalo.js`.
- **E6 (feita no Mod 505):** um cavalo por missão da história, com bônus fixo; regras em `missoes-cavalo.js`.
- **E7 (feita no Mod 506):** três atividades sem luta, uma por ato já refeito (`pesquisa-atividades.md`).

## Estado da construção
- **E2 pronta (Mod 501):** 25 níveis com limite por Despertar, 21 fragmentos (três por ato), dono marcado na luta, cena do Despertar, escolha de um dom entre três, aba Dons no inventário para trocar fora de luta, força fixa dos inimigos por ato. Regras em `evolucao.js`, imagem e tela em `evolucao3d.js`, lasca em `FragmentoLuz.glb` (feita no Blender por `tools/blender/m501_fragmento_luz.py`).
- Save antigo ganha os Despertares que a história já passou e um XP mínimo; os dons ficam para ele escolher no inventário.
- Servidor: `supabase/migrations/20261229160000_evolucao.sql` corta em silêncio o que a etapa não permite. **Aplicar junto com a dos tetos antes de publicar.**
- Consertados: recompensa por soltar as crianças, conquista "Libertador", `loadout` que sumia ao recarregar, cor do cavalo na nuvem.
- Limite conhecido: nas lutas da arena do Ato V com corpo que não é de demônio, o dono não leva a lasca acima da cabeça; o fragmento vem quando a rodada termina.
- **E3 (Mod 502):** a régua está em `moedas3d.js`. A história paga cerca de 1.500 no Ato I, 3.000 no II, 9.100 no III, 11.400 no IV, 15.000 no V, 24.000 no VI e 30.000 no VII. A loja inteira custa 115.500, com sete degraus da Forja (+3% de dano cada, um por ato). Só com a história falta o último degrau: quem faz missões e achados compra tudo. Save antigo rende de 10 vezes para cima, até pagar o que falta comprar, e o valor de antes fica guardado em `seven-sins-3d-moedas-antigas`. A migração `20261229170000_moedas.sql` precisa ser aplicada junto com as duas anteriores, antes de publicar.
- **E6 (Mod 505):** a posse e o bônus saem do ponto da história, sem campo novo no save. Os bônus não passam de 10%.
- **E7 (Mod 506):** Atos IV a VII ganham as deles na rodada da história de cada um.
