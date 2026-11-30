# Auditoria dos personagens GLB — Mod 379 (29/11/2026)

**Pedido do criador:** corrigir os erros visuais e a baixa qualidade de Ganância, Bispos 1–4, Demônio 1 e Enemy2/3/4;
asas da Ganância "feias, grossas e com voo extremamente bugado"; personagens que pisquem, se movam livremente e falem.

Ferramentas (reutilizáveis, Blender 5 via `pip install bpy`):
- `tools/blender/auditoria/auditar_glb.py` — malhas, triângulos, ossos, clipes, texturas, rig facial + renders frente/lado/costas.
- `tools/blender/auditoria/comparar_glb.py` — render antes/depois com a mesma câmera.
- `tools/modelos/suavizar_normais.py` — reescreve SÓ o buffer NORMAL dentro do GLB (ossos, clipes, UVs, texturas e tamanho idênticos).
- `tools/modelos/ganancia_asas.py` — corrige pesos e espessura das asas do `NewGanancia2.glb`.

## Achados

| Modelo ativo | Tris | Ossos | Clipes | Problemas |
| --- | --- | --- | --- | --- |
| VHAZRAEL.glb (Bispo 1) | 51 k | 23 | 16 | facetado (48 % cantos chapados) |
| NewBispo2_Otimizado.glb | 31 k | 23 | 10 | facetado |
| NewBispo3.glb | 31 k | 83 | 15 | facetado |
| NewBispo4.glb | 31 k | 36 | 15 | facetado |
| NewGanancia1.glb | 35 k | 66 | 12 | facetado |
| NewGanancia2.glb | 35 k | 96 | 18 | facetado; **asas com peso em dedos da mão esquerda, cabeça e chifres**; osso-base da asa direita solto na raiz |
| Demonio1.glb | 31 k | 50 | 16 | parcialmente facetado (22 %) |
| Enemy2-rig.glb | 35 k | 68 | 8 | normais já suaves — **não alterado** |
| Enemy3.glb / Enemy4.glb | ~10 k | 68 / 50 | 8 | facetado; malha e texturas 1K pobres (precisa de modelo novo) |

Nenhum dos nove tem morph targets nem ossos de olho/pálpebra/mandíbula: **piscar e falar exigem rig facial novo** (próxima etapa).

Causa do facetado: as malhas de IA chegam cortadas pelas costuras de UV (~2 vértices por triângulo) e ~50 % dos cantos usam a normal da própria face.

## O que a Mod 379 mudou
- Normais suavizadas a 35° (média ponderada por área entre vértices na mesma posição) em 6 modelos (Bispos 1–4, Ganância I/II). Demonio1/Enemy3/Enemy4 ficaram de fora: estão fixados por hash no guarda `glb-lossless-2026-11-12/audit.json`; alterá-los exige decisão explícita sobre esse guarda; cantos chapados caem de ~50 % para ~23 % (só quinas reais). 60° deixava as penas "borradas"; 35° foi escolhido por render comparativo.
- `NewGanancia2.glb`: 2.814 vértices de asa perderam a influência de dedos/cabeça/chifres (peso renormalizado). Medição no Blender com o mesmo reparentamento do runtime (`gkPrepareB`): girar só a mão esquerda arrastava **1.071 vértices de asa até 26,8 cm**; girar a cabeça, 287 vértices até 10 cm → depois: **0 vértices**. Espessura local das penas reduzida de ~3 cm para ~2,3 cm, raiz presa às costas.
- `?v=` dos GLBs trocado para `mod379-modelos`; teste `tests/modelos-personagens-mod379.test.mjs`.
- Validador Khronos: mesmos avisos/erros dos arquivos originais (alinhamento de accessors de animação pré-existente), nenhum novo.

## Não verificado
- Render no navegador/Three.js com os mapas de normal reais e no Android (o servidor local + Chromium foi bloqueado nesta sessão). Os renders foram feitos no Blender Workbench.
- "Asa grossa": a maior parte do volume é a curvatura da asa envolvendo o corpo, não camadas; mudar a silhueta exige remodelar a asa (etapa futura).

## Próximas etapas sugeridas
1. Rig facial: piscar (pálpebras/olhos emissivos via `eye-sockets3d.js`) e mandíbula para fala, por personagem.
2. Asas da Ganância: nova malha de asa (mais fina, penas em leque) com ossos próprios e batida de voo animada.
3. Enemy3/Enemy4: substituir por modelos novos (malha >25 k tris, texturas 2K).

## Mod 380 (29/11/2026) — NPCs, voo da Ganância e links
- **Cabelo dos moradores (Eldória e Cinzária, mesma fábrica `eldoria-meshy-npcs.js`)**: o encaixe era medido na pose do clipe assumindo cabeça em pé; no morador sentado (cabeça baixa) o cabelo ficava solto acima do crânio. Agora o encaixe (cabelo, couro cabeludo e barba) é medido na pose de ligação com o corpo sem inclinação, preso ao osso `Head` e a pose do papel é devolvida osso a osso. Verificado no Chromium (SwiftShader) com `npc-visual-qa.html`: sentado/vendedor/vendedora de 4 ângulos.
- **Olhar (`eldoria-npc-life.js`)**: quando o morador olha o herói a menos de 7 m, o corpo gira junto (até ±1,1 rad do posto); vigiar a estrada deixou de usar a pose de luta `Alert`.
- **Ganância**: pouso exige vão lateral de 1,15 m (asas/ombros) e prefere teto real (normal para baixo); cruzeiro com inércia; pouso com flare; no runtime, penas com atraso (chicote), batida assimétrica, corpo sobe na descida da asa, inclina para a frente com a velocidade e rola nas curvas. Testes em `tests/ganancia-voo-mod380.test.mjs` (simulação lógica); **o visual do voo não foi gravado em vídeo**.
- **Links**: README com só dois links (jogo e `?adm=1`).
- **Abertura (Marcha + Campo da Última Guerra)**: capturada no Chromium; achados sem correção ainda — câmera muito perto/dentro de efeitos na ultimate do VORGAZHEK (espada cruza a lente) e no selo do VHAZRAEL; plano da consequência do selo quase vazio. Falta o criador apontar qual "bug" vê no celular.
