# Relatório final — Galáxia 1 jogada do zero ao fim (28/12/2026)

Quem jogou foi o **piloto automático** (`tools/qa/piloto.cjs`): ele anda, conversa, luta, esquiva e morre como um jogador,
sem teleporte e sem matar por comando. Ele pula as cenas e não lê as falas. A partida foi feita em três trechos emendados,
porque parou duas vezes (celeiro e vulcão); em cada retomada o herói recebe nível e compras parecidos com os de quem jogou
até ali. "Divertido" e "chato" abaixo são a minha leitura dos tempos, das lutas e das imagens, não a opinião de uma pessoa.

## Tempo para zerar

**1 h 28 min** até "GALÁXIA 1 LIBERTADA", com 5 mortes e nenhum erro de página. Uma pessoa leva mais, porque vê as cenas,
lê, compra e explora; esse tempo ainda não foi medido. Mais da metade da partida foi luta (cerca de 45 min).

| Ato | Tempo | Mortes |
| --- | --- | --- |
| I · Eldória e Vhazrael | 12 min | 1 (Vhazrael) |
| II · Cinzária, vulcão e Vorgazhek | 12 min | 1 (Vorgazhek) |
| III · Invernália e Zar'khael | 21 min | 1 (Zar'khael) |
| IV · Estrada das Cartas, torre e Véraxion | 11 min | 1 (Véraxion) |
| V · Via dos Contratados e arena | 13 min (cerca de 6 a menos depois da correção da festa) | 0 |
| VI · Raiz, revanches e Ganância | 15 min | 1 (Ganância) |
| VII · Gaspar e o final | 4 min | 0 |

## Está divertido?

Sim, principalmente nas lutas grandes. Os pontos fortes:

- **Bispos e Ganância.** Todas as mortes foram em chefes, e nenhum prendeu a partida: a segunda tentativa sempre passou.
- **Variedade.** Cada ato tem lugar, cor e situação próprios: vulcão, neve, noite de controles trocados, torre, arena, raiz.
- **Torre do Ato IV.** Sete pisos em 4 minutos, sempre com inimigo diferente. É o melhor ritmo do jogo.
- **Poderes e espadas.** Enchem a tela e o jogo segue perto de 60 quadros por segundo neste PC.

## O que cansa ou é ruim

1. **Viagem do Ato III.** São 13 minutos de estrada até a cidadela, com lutas curtas e longos trechos vazios entre elas. É a parte mais arrastada.
2. **Arena do Ato V.** Sete lutas seguidas no mesmo lugar, de 17 a 60 segundos cada. A ideia é boa, mas o miolo se repete.
3. **Revanches dos quatro Bispos.** Vêm em fila, sem nada no meio, logo antes da Ganância.
4. **Ato VII curto.** Quatro minutos para fechar a história parecem pouco depois da Ganância.
5. **Muito efeito junto.** Com dois poderes ao mesmo tempo contra a Ganância fica difícil ver o golpe dela chegando.
6. **Subida do Guardião (Ato I) e encosta do vulcão (Ato II).** A primeira é vazia e a segunda é escura demais.

## O que foi corrigido durante a partida

- **Rio de Eldória (Mod 489):** quem entrava na água ficava preso para sempre. Agora sai pelos dois lados, e a seta leva à ponte.
- **Buraco entre pedras (Mod 490/491):** o herói ficou preso na boca do vulcão. Agora quem tenta andar num espaço fechado volta sozinho para o caminho.
- **Câmera nas magias do céu (Mod 491):** o herói saía por baixo da tela. No Gaspar não acontece mais; contra a Ganância ainda acontece por instantes nos poderes supremos.
- **Festa do Ato V (Mod 491):** a seta mandava atravessar as mesas. O trecho caiu de uns 7 minutos para 21 segundos.
- **Bola vermelha na estrada de Eldória (Mod 492):** peças de efeito sem uso ficavam empilhadas no meio do caminho, em tamanho cheio, à vista de quem chegava à vila. Sumiram.
- **Antes, no Mod 487:** a Ganância podia terminar fora da arena e travar o final; quem caía longe renascia a quase 1 km.

## O que falta

**Antes de lançar**

- Testar num celular de verdade. Até agora só foi testado no PC, simulando a tela do celular.
- Uma pessoa jogar do zero: o piloto não sente tédio, não ouve o som e não julga a história.
- Ouvir os sons do cavalo.
- Terminar a entrada com conta: falta acertar o endereço do site no Supabase e criar o acesso do Google.
- Diminuir o carregamento: são 138 MB no total, e ainda há uma travada de uns 2,5 segundos.

**Para melhorar**

- Encurtar a viagem do Ato III ou colocar nela acontecimentos de história.
- Dar uma regra própria a duas ou três das sete lutas da arena.
- Clarear a encosta do vulcão.
- Artes novas para a loja e o inventário pelo Leonardo, já conectado: 6 imagens, 120 créditos (20 cada). Só com o OK do criador.
