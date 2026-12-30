# Pesquisa — terras de cinza, ruína e dano medido (Mod 542)

## O que a busca trouxe
- Rachadura de lava: a divisa entre células de Voronoi sai da diferença entre a distância da mais próxima e a da segunda
  (GameDev.net Shader Lab, <https://gamedev.net/shaderlab/22-voronoi-cells/>).
- Brilho com queda do centro para a borda, e nem toda fenda acesa: pensar em onde a lava realmente corre.
- Espaço entre acontecimentos na estrada: os guias divergem (de 30–40 s até 60–120 s). Usado só para avaliar o Ato III.
- Sobre dano em porcentagem em missão de resgate a busca não trouxe nada útil; a correção veio do próprio código, que pedia 12%.

## O que foi feito
- `cinza-rochas3d.js`: afloramento em camadas com cinza em cima, crosta em placas sem emenda, parede quebrada.
- `pedra-lavrada3d.js`: ruína em fiadas com musgo e tinta de cantaria para a pedra da praça.
- `equilibrio3d.js`: tipo `medido` para dano que já é parte da vida.

## Lição
Icosaedro do three.js não divide vértices: com poucas faces, `computeVertexNormals` dá faceta. Calcular a normal pela forma.
Dano em parte da vida nunca passa pelo peso do ato. Estado do mundo tem de valer também ao abrir o save, não só na cena.
