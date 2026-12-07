# Mod 397 — Anjo-Guia novo, Sandra e herói animados (Meshy)

Pedido do criador: trocar de fato o modelo 3D do Anjo-Guia, animá-lo, dar à Pessoa Misteriosa (Sandra) movimentos e
poderes que não sejam genéricos nem de fumaça, e novas animações ao herói.

## Créditos Meshy (limite combinado: 400)
| etapa | créditos |
|---|---|
| imagem do Anjo (texto→imagem, 1 imagem) | 9 |
| modelo do Anjo (imagem→3D, 1 modelo, sem Multi-View) | 15 |
| rig do Anjo | 5 |
| 7 animações do Anjo (Idle, Talk, Agree, Listen, Bow, Cast, Slam) | 21 |
| 12 animações do kit (nado ×2, queda, golpe, nocaute, levantar, 5 golpes/esquiva/corrida da Sandra) | 36 |
| **total** | **86** |

Um único rig (o do Anjo) gerou todas as animações; o kit é transferido para o herói e para a Sandra por direção dos ossos
(`retargetWorldClips` com `MESHY_RIG_NAMES`), sem gastar rig extra.

## Arquivos
- `AnjoGuia396.glb` — modelo novo + 9 clipes (Idle, Walking, Running e 6 gestos). `AnjoGuiador-otimizado.glb` continua
  como reserva das cinemáticas.
- `AnimKit396.glb` — só esqueleto e clipes (sem malha).
- `tools/visual-lab/glb-merge-clips.cjs` — junta clipes de vários GLBs do mesmo rig num GLB base, por nome de nó.
  Substitui a tentativa com Blender 5.3, cuja exportação NLA saía com clipes vazios (só a pose de repouso).
- `sandra-ally-vfx3d.js` — Corte Carmesim (meia-lua), Selo Escarlate (selo de runas + lança de luz) e Ilusão Rubra
  (cópia vermelha com skinning que some em fatias). Aditivo, com núcleo branco, sem fumaça.

## Correções descobertas no teste no navegador
- `retargetWorldClips` reaproveitava a pose final do clipe anterior como ponto de partida do seguinte: o quadril ia se
  deslocando ~2 m. Agora cada clipe parte da mesma pose.
- Clipes que começam deitados (levantar) mediam a escala do quadril no 1º quadro e enterravam o corpo: opção `absY`.
- O ajuste "pé no chão" puxava o herói para baixo da terra durante o nocaute (que lança o corpo para trás): desligado
  nesse clipe.
- De bruços, o nado ficava debaixo d'água: o corpo sobe até a linha d'água conforme a velocidade.

## Verificado no navegador (capturas locais, desktop)
Gestos do Anjo trocando de pose; golpe/nocaute/levantar, queda livre e nado do herói; Sandra alternando chute, selo e
ilusão contra o Guardião, com dano. Não houve avaliação em celular real nem medida de semelhança com referência.
