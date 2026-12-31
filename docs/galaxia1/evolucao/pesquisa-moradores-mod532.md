# Moradores (Mod 532)

**Problema visto nas fotos**: homens com a roupa pintada no corpo (parecia malha justa), descalços, e quase todos carecas com cabelo pintado.

**Referências**
- hoyolab.com/article/37808136: os moradores do Genshin repetem o mesmo tecido e trocam a paleta. Daqui veio o conjunto de 8 paletas sobre as mesmas peças.
- gamebanana.com/questions/48574: troca de cabelo por grupo de vértices. Daqui veio "vários cortes, um só encaixe".
- A busca trouxe pouco sobre roupa de figurante; o resto foi decidido olhando foto do próprio jogo.

**Feito**
- `RoupaHomem.glb` (838 KB, `tools/npc/roupa.py`): peças costuradas sobre o corpo e soltas em simulação de pano no Blender, com os pesos do mesmo esqueleto.
- `Cabelos.glb` (2,5 MB, `tools/npc/cabelos.py`): Longo, Ombro, Chanel, Rabo, Coque, Tranças, Curto e Topete. Troca os dois GLBs antigos (2,6 MB somados), que saíram do projeto e ficam no histórico do git; o script precisa deles para rodar de novo.
- `SapatoMenino.glb` (66 KB, `tools/npc/sapato-menino.py`).
- `roupa-aldeao3d.js`: junta as peças numa malha só, com a cor da pessoa, e tira do desenho o corpo coberto (de 10,4 mil para 3,5 mil triângulos). Pessoa vestida: até 13,7 mil triângulos, contra 10,4 mil antes.
- Quem senta ou está caído usa barra curta: a túnica comprida atravessava as pernas dobradas.

**Conferido**: estúdio (14 moradores, andando, sentado, caído, de costas), vila no Ato II e no Ato III, jaulas, dojo e feira do Ato V. O Bento de ouro do Ato III é da história.
**Não conferido**: Teren na carroça, ajoelhados da caverna de gelo e celular de verdade.
