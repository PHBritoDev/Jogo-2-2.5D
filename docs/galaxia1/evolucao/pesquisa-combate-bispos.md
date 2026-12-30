# Pesquisa: ultimates dos Bispos e inimigos comuns (Mods 514 a 517)

- Explosão que parece grande nasce de várias menores em sequência, com intensidade crescente, e não de uma só: [Larian e The Riftbreaker, PC Gamer](https://www.pcgamer.com/how-great-game-explosions-are-made). Usado nos três tempos da explosão do VORGAZHEK e no chão que estoura em fila na Ruptura do Trono.
- Aviso rápido, estouro e dispersão lenta; a escala engana quando os tempos são iguais: [fórum Real Time VFX](https://realtimevfx.com/t/looking-for-feedback-on-explosion-vfx/29528).
- Feixe de anime em camadas (miolo, corpo e véu): [80.lv](https://80.lv/articles/using-unreal-engine-to-make-an-anime-inspired-stylized-fire-beam-vfx).
- O aviso do golpe mistura animação, som e efeito, e o jogador reage ao começo do movimento: [Game Developer](https://gamedeveloper.com/design/enemy-attacks-and-telegraphing). Por isso o primeiro corte dos cobradores não fica abaixo de 0,28 s, mesmo mais rápido.
- Não achei fonte sobre o golpe da Saber quadro a quadro nem tempo ideal de luta contra inimigo comum. A régua aqui é a do criador: nenhuma luta de bando curta demais.
- Aprendido em foto: brilho aditivo some em cenário claro (é preciso escurecer a cena); peça de fogo solta e rala parece defeito (juntar mais e maiores); explosão que passa da câmera tampa a luta (subir a bola de cima).
- Portal do Bispo 2 (Mod 519): camadas separadas (miolo, turbilhão, borda, fagulhas), cada uma com a sua velocidade: https://dev.epicgames.com/documentation/fortnite/mystic-portal-3-create-portal-material-in-unreal-editor-for-fortnite; anel em camadas e giro em coordenada polar: https://polycount.com/discussion/238577. Lição: cor somada clareia demais; elevar a cor a 1,75 devolve o azul e o violeta.
