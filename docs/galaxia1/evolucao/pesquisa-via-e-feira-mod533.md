# Via dos Contratados e feira do Coliseu (Mod 533)

**Problema visto nas fotos**: a feira vendia barras cinza e discos lisos; a escola de luta era um anel de postes pretos; túmulos, mesa do jantar e carroça eram caixas; as árvores eram bolas e cones; o capim ficava preto de um lado.

**Referências**
- Copa de anime: placas de folha com a luz de uma bola em volta (forums.unrealengine.com/t/stylized-fluffy-tree-style/625736; trungduyng.substack.com, "Anime Foliage Pipeline"). A segunda recomenda separar por tufo, e não na árvore toda: foi o que fizemos. Não achei documento sobre o shader do próprio Genshin.
- Pinheiro-manso: 12 a 20 m, copa larga e rasa, galhos a 30°–60°, casca avermelhada (en.wikipedia.org/wiki/Stone_pine; ask.ifas.ufl.edu/publication/ST472). No jogo ele tem 4 a 9 m, para caber na câmera.
- Barraca: moldura de madeira com lona de algodão (historicgames.com/merchideas; rosaliegilbert.com/inventory_tent.html). Nada específico sobre como armeiro ou flecheiro expunham; a arrumação é nossa.

**Feito**
- `FeiraKit.glb` (3,2 MB, `tools/blender/m533_kit_feira.py`): barraca com toldo solto em simulação de pano, seis mercadorias diferentes, placa com o nome da casa.
- `ViaKit.glb` (4 MB, `tools/blender/m533_kit_via.py`): rocha dos cartazes, escola, muro das crianças, carroça, mesa do jantar, lanternas, mesa da Ganância e cinco túmulos. Posição e colisão não mudaram.
- `arvores-via3d.js`: pinheiro-manso, cipreste, oliveira e moita; plantadas em pedaços do mapa para só desenhar o que se vê.
- Os dois arquivos passam por quantização (posição 14 bits, normal 8 bits).

**Conferido**: fotos de cada lugar de dia e de noite; feira, jantar e escola a 60 quadros no PC, qualidade alta.
**Não conferido**: celular de verdade.
