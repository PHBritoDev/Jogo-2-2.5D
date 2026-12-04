# Mod 391 — fluidez, PC e esgrima do Demônio 4

## Desempenho
- **Voo/poderes da Ganância**: as consultas de voo, pouso, teto e ponto de parede faziam `Raycaster` na malha inteira da arena várias vezes por quadro. Agora `arena-collide3d.js` monta uma grade uniforme de triângulos uma vez por arena (DDA 3D + Möller–Trumbore, respeitando o lado do material). `tests/arena-colisao-mod391.test.mjs` compara 600 raios com o Raycaster.
- **Shaders**: `warmDimensionPrograms()` compila os programas dos VFX da dimensão (inclusive `InstancedMesh` vazias) ao entrar, em fatias, para a primeira técnica não travar.

## Ganância — selos (fase III)
Feixe sustentado (~2,3 s) com dano por tique, impacto com coluna de luz, cratera em brasa, detonações em cadeia ao longo do feixe e explosão final, com tremor de câmera e hit-stop.

## Controles de PC
| Ação | Tecla |
|---|---|
| Atacar | clique esquerdo |
| Escudo (atual) | botão direito do mouse / G |
| Dash | Shift / F / botões laterais do mouse |
| Pulo | Espaço |
| Correr (alterna) | C |
| Travar alvo | T / botão do meio |
| Ajuda | H / F1 |

A defesa antiga (K / botão direito segurando) foi removida. Capturar o mouse não interrompe mais o movimento.

## Movimento livre
Dash e pulo cancelam o golpe básico; o golpe aéreo sustenta o herói (a descida só fecha a 4ª batida); dash no ar não despenca.

## Demônio 4 — esgrima de garras
`demonio4-combat3d.js`: 6 golpes sobre clipes sintetizados novos (`rakeR`, `rakeL`, `cross`, `upper`, `frenzy`, `pounce`) e 6 cadeias táticas (pressão, castigo, quebra, frenesi, curto, salto). Rastro de brasa em três sulcos preso aos ossos reais da mão e crescente dourada nos finalizadores (`demonio4`/`demonio4F`). Testes: `tests/demonio4-esgrima-mod391.test.mjs`, `tests/mod391-contrato.test.mjs`.
