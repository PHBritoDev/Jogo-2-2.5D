# Evidência in-game — Demonio2 e Demonio3

Jogo real (`mundo-3d-prototype.html?debug3d=1&testeEnemy3=1` / `testeEnemy2=1`, laboratório da esquadra com 3 atores),
Chromium headless (Playwright) + SwiftShader, Three.js 0.160.0, **852×393**, gráficos baixos, relógio do jogo em passos
fixos (`combatStep`, 1/8 s por quadro), câmera de inspeção lateral. Script: `tools/visual-lab/demonios-ingame-qa.cjs`.

- **Demonio3**: `Demonio3.glb` carrega no rig `demonio3`; nos 14 s usou 7 golpes (gancho, corte, rasgo, duplo, triplo,
  ascendente, queda) em 5 cadeias (pressão, técnico, castigo, quebra, curto) e o dash de perseguição; 53 contatos de dano
  registrados pelo resolvedor do jogo, 0 erro de página/console.
- **Demonio2**: `Demonio2.glb` no rig `demonio2`; 4 golpes da dança (redemoinho, tripla, contra, ceifa) e os três poderes
  (vórtice, trindade, colapso + onda); 50 contatos, 0 erro.
- Achado e corrigido pelo QA: `BufferAttribute.getComponent` não existe na r160 → a criação do corpo do Demonio3 falhava.

Limites: o relógio de QA avança o jogo mais rápido que o tempo real, então a graça pós-acerto (medida em tempo real) não
é exercitada aqui — a regra de dano em sequência está provada em `tests/demonio3.test.mjs`/`tests/demonio2.test.mjs`
com a mesma função do jogo (`seqFollowupAllowed`). SwiftShader não mede FPS de celular; nada testado em Android físico.
