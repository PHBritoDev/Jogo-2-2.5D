# Mod 539 — entrada do jogo (V1, V2 e V3)

## O que foi procurado
- Tela de entrada do Genshin: o fundo muda com a hora do dia e a porta é um lugar da história. Fonte: página "Login Menu Dusk" da wiki (feita por fãs).
- "The Understated Beauty of the Title Screen" (Super Jump Magazine): a primeira tela dá o tom do jogo, e a passagem dela para a partida sem corte é a tendência recente.
- A busca não trouxe nada sobre a tela do Wuthering Waves.

## O que saiu disso
- **V1, travando:** a cena 3D roda num Web Worker com OffscreenCanvas. Montar o mundo segurava a página por até 2 s e a cena parava junto. Medido no PC: a pior parada fica entre 0,4 e 0,7 s, e depois do carregamento são 60 quadros por segundo. O que sobra vem da placa de vídeo, que é dividida com o jogo. Navegador sem OffscreenCanvas usa o jeito antigo.
- **V2, deformados:** eram os quatro Bispos. Tocavam o passo de andar parados no ar: a túnica do ZAR'KHAEL rasgava e a asa do VÉRAXION dobrava sobre a cabeça. Agora ficam na pose inteira e só a barra da roupa e as asas balançam.
- **V3, Galáxia 1:** arte feita no Blender com os modelos do jogo (`tools/blender/m539_capa_galaxia1.py`), em duas camadas que acompanham o mouse ou o celular, moedas caindo e passagem em luz. A tela inteira aceita o toque.
- A espada equipada voltou a aparecer na primeira tela.
- Barra de vida: "SOLDADO DO VULCÃO E MAIS 2" quando o grupo é misturado.

## Limites
- Medido no PC e no tamanho de tela de celular dentro do PC. Celular de verdade não foi medido.
- Fatiar o aquecimento por material novo não mostrou ganho nas medidas e foi desfeito.
