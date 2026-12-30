# Relatório final — Galáxia 1 (30/12/2026, Mod 542)

Quem jogou foi o **piloto automático** (`tools/qa/piloto.cjs`): anda, conversa, luta, esquiva e cai como jogador, em tempo
real, sem teleporte e sem matar por comando. Ele pula as cenas e não lê. A história foi jogada em **três trechos**, porque o
piloto parou duas vezes (vigias do Ato I e Carcereiro do Ato II). Nas duas o jogo estava funcionando; quem errou foi o piloto.
Em cada retomada o herói recebe nível e compras parecidos com os de quem jogou até ali. "Divertido" abaixo é a minha leitura
dos tempos e das imagens, não a opinião de uma pessoa.

## 1. Etapas
Os sete atos têm história nova e foram jogados até "GALÁXIA 1 LIBERTADA". Todo ato tem ao menos uma parte sem luta.

## 2. Tempo real da jornada
Cerca de **1 h 40 min**, sem nenhum erro de página. Uma pessoa leva mais, porque vê as cenas, lê, compra e explora.

| Ato | Tempo | Quedas |
| --- | --- | --- |
| I · Eldória e VHAZRAEL | 22 min | 6 (1 na armadilha da gaiola, 5 no VHAZRAEL) |
| II · Cinzária, vulcão e VORGAZHEK | 13 min | 0 |
| III · Sakura, Invernália e ZAR'KHAEL | 25 min | 1 (ZAR'KHAEL) |
| IV · Torre do VÉRAXION | 14 min | 1 (VÉRAXION) |
| V · Coliseu | 7 min | 0 |
| VI · Deserto e Ganância | 12 min | 0 |
| VII · Gaspar | 8 min | 4 (fogo na vila) |

## 3. Problemas achados jogando, já corrigidos
- **VHAZRAEL pesado demais (Mod 541):** cinco quedas seguidas. O golpe dele baixou e o alívio de quem cai subiu. Repetido só o
  trecho dele, com um herói um pouco mais forte, passou de primeira com 15% da vida.
- **Fogo do Gaspar tirando 54% em vez de 12% (Mod 542):** o peso do ato entrava em cima de um dano que já vinha pronto. O mesmo
  erro existia em duas partes: o cavalo do último guarda (Ato V) e a prova do gelo. Repetido o resgate: nenhuma queda, 155 s em vez de 254 s.
- **Casas de pé em cima da lava (Mod 542):** quem abria o jogo depois do Ato II via Cinzária inteira de novo.
- **Lascas e pedras pretas na saída do vulcão (Mod 542):** eram o chão furando a encosta e rochas de poucas faces.
- **Ruína de caixas lisas na frente de uma casa (Mod 542):** refeita em pedra gasta e levada para a beira do lago.

## 4. Melhorias
Entrada sem congelar por segundos, tela própria da Galáxia 1, HUD em ordem, 46 conquistas, moradores novos, água com fundo, um
demônio por ato até o IV e todos juntos do V em diante.

## 5. Sistemas refeitos
Evolução do herói, magias com cinco níveis, cavalo em oito etapas, missões dos cavalos, supremas dos Bispos, erupção, provas da
torre, regras do Coliseu, travessia do deserto, resgate e defesa da vila.

## 6. Modelos
Feitos no Blender nesta fase: torre do Tribunal, memorial, estradas, deserto, Coliseu, armas nas mãos dos Bispos, armaduras do
cavalo e peças dos eventos. Na Mod 542, rochas, crosta, paredes e ruína são geradas por código, sem arquivo novo para baixar.

## 7. Créditos
Nada gasto do Mod 498 ao 542 em Tripo, Meshy, Leonardo ou ElevenLabs. Restam cerca de 21 créditos no Meshy.

## 8. Testes automáticos
2.282 aprovados, nenhuma falha, 3 pulados.

## 9. Testes no jogo
Jornada completa no PC, com o jogo perto de 60 quadros por segundo nas fotos. Vulcão, vila, Sakura e entrada conferidos por foto.
A entrada e as águas também em tela do tamanho de celular, simulada no PC.

## 10. O que ainda cansa
1. **Viagem do Ato III:** 10 minutos de estrada com uma luta só. Tem conversas e a missão do cavalo, mas continua a parte mais lenta.
2. **ZAR'KHAEL e VÉRAXION:** cada tentativa leva perto de 4 minutos.
3. **Moedas demais:** o piloto terminou com 133 mil sem gastar. Uma pessoa vai comprar tudo antes do fim.

## 11. Pendências
**Dependem do criador:** autorizar a publicação; aplicar no servidor as migrações 20261229150000, 20261229160000,
20261229170000, 20261229180000 e 20261230120000; ligar Google, Facebook e Discord no painel e entrar com conta de verdade;
jogar num celular de verdade; ouvir a trilha e os sons.

**Não conferido por mim:**
- No celular: queda e volta da Mira, perseguição do Ato VI, lava e erupção, estradas e torre novas.
- Cena da torre caindo, do Bispo até o fim, e a queda do Coliseu com as pedras novas, em vídeo.
- Salvar e reabrir no meio do Ato VII; perder para o Gaspar e tentar de novo.
- Juízo dentro de lugares fechados; plateia voltando a ser gente.
- Presos correndo no lugar no Ato III e demônios tremendo: não vi nas fotos, mas não repeti o caso.
- A mudança do VHAZRAEL numa partida desde o começo.

## 12. Branches
Tudo em commits locais na `claude/r31-personagens-certos`. Nada enviado, nenhum PR, nenhum merge.

## 13. Situação final
**Dá para zerar, não vi nada que prenda o jogador, e a lista de pedidos está feita. Ainda não está pronto para lançar.** Falta o que só
uma pessoa pode dizer: jogar num celular de verdade, entrar com conta de verdade e jogar do zero sem ajuda. Se esses três
passarem, eu lançaria.
