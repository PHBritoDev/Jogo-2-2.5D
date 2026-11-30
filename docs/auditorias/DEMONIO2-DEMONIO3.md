# Demonio2 e Demonio3 — substituição do Enemy2/Enemy3 (Mod 381)

## Demonio3 (novo modelo do criador; substitui o Enemy3)
- **GLB**: `Demonio3.glb` 22,81 → 6,11 MB (−73 %). `gltf-transform` dedup + prune + resample (tolerância 1e-4) + texturas
  PNG→WebP q90 (EXT_texture_webp, já usado no jogo) + normais suavizadas a 35° (cantos chapados 26 % → 12 %).
  Preservados: 12 clipes × 64 canais, 32 ossos, 1 material, 3 texturas 2048². Draco/Meshopt **não** aplicados: o loader do
  jogo não registra decodificador (mudaria o pipeline de carga). Render comparativo: diferença média 0,1/255 (p99 2/255).
- **Sem respiração**: o arquivo não tem idle; a guarda parada é o 1º quadro do `Left_Hook_from_Guard` (`D3_guarda`).
- **Garras**: sem edição destrutiva da malha. Máscara por pele (vértices presos só à mão, além da palma) acende a ponta em
  brasa carmesim na antecipação/contato do golpe (`demonio3-vfx3d.js`).
- **Combate** (`demonio3-combat3d.js`): 8 golpes nos clipes reais, janelas no pico de velocidade da mão; 6 cadeias
  (pressão, técnico, castigo, quebra-guarda, fúria, curto) escolhidas por contexto, sem repetir as duas últimas; emenda
  de 0,06 s dentro da cadeia, 0,42 s ao fechar.
- **2º golpe sem dano (causa)**: cada golpe nativo era um ataque novo (combo=1) e caía na graça de 850 ms do herói.
  Correção no motor: a cadeia inteira compartilha `seqKey`/`seqN` (regra existente `seqFollowupAllowed`): o 2º, 3º… golpe
  entram em ordem; esquiva, dash e esquiva perfeita continuam protegendo; cada janela acerta uma vez; só o finalizador
  empurra forte.
- **IA**: dash de perseguição só com o alvo FUGINDO (afastamento > 1,2 m/s) ou longe (>5,5 m), mira curta prevista
  (0,35 s), recarga 2,6 s; flanco lateral contra quem defende de perto (recarga 4,2 s); sem dash aleatório.
- **VFX**: rasgo carmesim fino em três riscos (`demonio3`) e crescente única no finalizador (`demonio3F`), amostrados
  na base/ponta reais da mão; impacto curto. Sem fumaça.
- Mini-chefe do Ato III (`e3boss`, katana) mantém kit e magias (Nadir/Barragem/Singularidade) — agora no corpo do Demonio3.

## Demonio2 (ex-Enemy2)
- `Enemy2-rig.glb` → `Demonio2.glb` (mesmo conteúdo, 2,7 MB); `Enemy2.glb`/`Enemy2.png` (fontes não usadas) removidos.
- **Estilo próprio — dança de redemoinho** (`demonio2-combat3d.js`): 5 golpes recortados de Skill_03 / Attack /
  Triple_Combo / avanço em fúria, com **giro procedural do corpo** (contra-giro de antecipação, aceleração e freio
  suaves; dano em 360° só nas janelas do giro) e 5 cadeias de ritmo ondulado (giro → leitura → pesado).
- **Poderes**: Vórtice vira a resposta à distância (prioridade com o alvo longe/fugindo; colado, a dança vem primeiro);
  Trindade e Colapso mantidos. **Fumaça**: as manchas escuras sem forma na base dos furacões viraram braços de espiral
  rasantes sugados para o pé do funil; a nuvem de dissipação do Colapso virou anel de brasas da onda. Pool de fumaça
  removido.
- **VFX de golpe**: faixas magenta de borda negra (`demonio2`) e arco largo nos giros/pesados (`demonio2G`).

## Testes
`tests/demonio3.test.mjs`, `tests/demonio2.test.mjs` (cadeia com graça real, dano duplicado, perseguição/flanco,
anti-repetição, determinismo 30/60/144 FPS, giro, ausência de fumaça, assets) + atualização dos testes antigos.
QA no jogo real: `tools/visual-lab/demonios-ingame-qa.cjs` (Chromium/SwiftShader, 852×393, gráficos baixos).
